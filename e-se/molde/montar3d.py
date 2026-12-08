"""Montador da série "E SE...?" com o palco 3D (voxel).

Uso:
  python3 e-se/molde/montar3d.py e-se/episodios/01-sol.json                       # vídeo completo
  python3 e-se/molde/montar3d.py e-se/episodios/01-sol.json --quadros 2.0,9.5      # só PNGs (segundos do vídeo)

Estrutura (fixa): página com as 6 tirinhas -> o quadro 1 cresce até a tela cheia e a história acontece ->
volta para a página -> quadro 2 ... -> página final com os 6 acesos. Sem gancho e sem chamada no final.
Tempos do roteiro são "de cena" (contínuos); o montador encaixa as transições entre os quadros.
As imagens 3D saem do palco (e-se/palco3d) em baixa resolução e ficam em cache (e-se/cache/r3d).
"""
import argparse, copy, hashlib, json, math, os, subprocess, sys, wave
import numpy as np, cv2
from PIL import Image, ImageDraw

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
from render import (texto_contorno, onomatopeia_img, colar, smooth, back, EASE, lerp, voz, ler_wav, som,  # noqa: E402
                    moldura, apagar, sombra, vinheta, fonte, W, H, FPS, COLX, ROWY, PW, PH, AMBER, FUNDO, SR, ESE, CACHE)

RAIZ = os.path.dirname(ESE)
R3D = os.path.join(CACHE, 'r3d')
F_QUADRO, F_TELA = 4, 3                 # tamanho do "pixel" na tirinha e na tela cheia
P_INICIO, Z_ENTRA, Z_SAI, PAUSA, FINAL = 0.7, 0.38, 0.32, 0.12, 1.8


def io(x):  # ease in-out
    x = min(1.0, max(0.0, x))
    return 4 * x ** 3 if x < 0.5 else 1 - (-2 * x + 2) ** 3 / 2


def interp(a, b, e):
    if isinstance(a, (int, float)) and isinstance(b, (int, float)) and not isinstance(a, bool):
        return a + (b - a) * e
    if isinstance(a, list) and isinstance(b, list) and len(a) == len(b) and all(isinstance(v, (int, float)) for v in a + b):
        return [x + (y - x) * e for x, y in zip(a, b)]
    return b if e >= 1 else a


def trilha(keys, T):
    if T <= keys[0][0]: return copy.deepcopy(keys[0][1])
    for a, b in zip(keys, keys[1:]):
        if a[0] <= T < b[0]:
            ease = b[2] if len(b) > 2 else 'suave'
            return interp(copy.deepcopy(a[1]), copy.deepcopy(b[1]), EASE[ease]((T - a[0]) / max(1e-6, b[0] - a[0])))
    return copy.deepcopy(keys[-1][1])


def pôr(d, caminho, v):
    ps = caminho.split('.')
    for p in ps[:-1]:
        if not isinstance(d.get(p), dict):
            if d.get(p, 0) is None: return          # objeto desligado (ex.: lua = null)
            d[p] = {}
        d = d[p]
    d[ps[-1]] = v


class Ep:
    def __init__(self, path):
        self.ep = ep = json.load(open(path, encoding='utf-8'))
        self.cams = ep['cameras']; self.Q = ep['quadros']
        assert len(self.Q) == 6, 'o formato pede exatamente 6 quadros'
        # linha do tempo do vídeo
        self.seg = []; v = 0.0
        self.seg.append(('inicio', None, v, P_INICIO)); v += P_INICIO
        for i, q in enumerate(self.Q):
            self.seg.append(('entra', i, v, Z_ENTRA)); v += Z_ENTRA
            self.seg.append(('joga', i, v, q['ate'] - q['de'])); v += q['ate'] - q['de']
            self.seg.append(('sai', i, v, Z_SAI)); v += Z_SAI
            if i < 5: self.seg.append(('pausa', i, v, PAUSA)); v += PAUSA
        self.seg.append(('final', None, v, FINAL)); v += FINAL
        self.total = v
        self.vel = ep.get('narracao_velocidade', 0.95)
        self.falas = []
        for f in ep.get('narracao', []):
            p = voz(f['texto'], self.vel)
            self.falas.append((self.v_de(f['t']), len(ler_wav(p)) / SR, f['texto'], f.get('legenda', True), p))
        self.eventos = ep.get('eventos', [])
        self.header = self._header(); self.fundo = self._fundo()
        self.pedidos = {}

    # ---------- tempo
    def v_de(self, T):
        """tempo de vídeo em que a cena está no instante T (durante a parte 'joga')."""
        for tipo, i, v0, d in self.seg:
            if tipo == 'joga' and self.Q[i]['de'] <= T < self.Q[i]['ate'] + 1e-6:
                return v0 + T - self.Q[i]['de']
        return self.total

    def em(self, v):
        for s in self.seg:
            if s[2] <= v < s[2] + s[3]: return s
        return self.seg[-1]

    # ---------- estado e câmera
    def estado(self, T):
        e = {}
        for caminho in sorted(self.ep['trilhas'], key=lambda c: c.count('.')):
            pôr(e, caminho, trilha(self.ep['trilhas'][caminho], T))
        return e

    def cam(self, nome_ou_dict):
        return dict(self.cams[nome_ou_dict]) if isinstance(nome_ou_dict, str) else dict(nome_ou_dict)

    def camera(self, i, T):
        cs = self.Q[i]['cortes']; k = 0
        for j, c in enumerate(cs):
            if T >= c['t']: k = j
        c = cs[k]
        a = self.cam(c['cam'])
        if 'fim' in c:
            fim = cs[k + 1]['t'] if k + 1 < len(cs) else self.Q[i]['ate']
            b = self.cam(c['fim']); e = smooth((T - c['t']) / max(0.01, fim - c['t'])) * 0.999
            a = {kk: interp(a[kk], b[kk], e) for kk in a}
        return a

    def impacto(self, T):
        z, dx, dy = 0.0, 0.0, 0.0
        for e in self.eventos:
            u = T - e['t']
            if u < 0 or u > 0.6: continue
            if e.get('soco'): z += e['soco'] * math.exp(-u / 0.12)
            if e.get('tremida'):
                a = e['tremida'] * math.exp(-u / 0.15); dx += a * math.sin(u * 90); dy += a * math.cos(u * 71)
        return z, dx, dy

    # ---------- pedidos ao palco 3D (com cache)
    def pedido(self, T, cam, w, h):
        spec = {'t': round(T, 4), 'w': int(w), 'h': int(h), 'cam': cam, 'estado': self.estado(T)}
        k = hashlib.md5(json.dumps(spec, sort_keys=True).encode()).hexdigest()[:16]
        self.pedidos[k] = spec
        return k

    def img(self, k, w, h):
        return Image.open(os.path.join(R3D, k + '.png')).convert('RGB').resize((int(w), int(h)), Image.NEAREST)

    def renderizar_pedidos(self):
        os.makedirs(R3D, exist_ok=True)
        falta = [dict(v, nome=k) for k, v in self.pedidos.items() if not os.path.exists(os.path.join(R3D, k + '.png'))]
        print('imagens 3D: %d no total, %d novas' % (len(self.pedidos), len(falta)), flush=True)
        if not falta: return
        arq = os.path.join(CACHE, 'pedidos3d.json')
        json.dump(falta, open(arq, 'w'))
        subprocess.run(['node', os.path.join(ESE, 'palco3d', 'capturar.mjs'), arq, R3D], check=True, cwd=RAIZ)

    # ---------- layout fixo
    def _fundo(self):
        im = Image.new('RGBA', (W, H), FUNDO + (255,)); d = ImageDraw.Draw(im)
        for y in range(0, H, 22):
            for x in range((y // 22) % 2 * 11, W, 22):
                d.ellipse([x - 2, y - 2, x + 2, y + 2], fill=(38, 30, 50, 255))
        return im

    def _header(self):
        im = Image.new('RGBA', (W, 312), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
        tag = 'E SE...? #%02d' % self.ep['numero']
        f = fonte(46); tw = f.getlength(tag)
        d.rounded_rectangle([W / 2 - tw / 2 - 22, 150, W / 2 + tw / 2 + 22, 210], 12, fill=AMBER + (255,), outline=(0, 0, 0, 255), width=4)
        d.text((W / 2 - tw / 2, 148), tag, font=f, fill=(0, 0, 0, 255))
        px = 66
        while fonte(px).getlength(self.ep['titulo']) > 1000: px -= 2
        t = texto_contorno(self.ep['titulo'], px, (255, 255, 255), borda=6)
        im.alpha_composite(t, (int(W / 2 - t.width / 2), 212))
        return im

    def slot(self, i):
        return (COLX[i % 2], ROWY[i // 2], PW, PH)

    def capa(self, i, depois):
        q = self.Q[i]
        T = q['ate'] - 1 / FPS if depois else q['de']
        return T, self.camera(i, T)

    # ---------- planejamento de um frame: devolve a lista de "camadas" a desenhar
    def plano(self, v):
        tipo, i, v0, d = self.em(v)
        u = v - v0
        P = {'tipo': tipo, 'i': i, 'u': u, 'thumbs': {}}
        feitos = set()
        if tipo in ('entra', 'joga', 'sai', 'pausa'): feitos = set(range(i)) | ({i} if tipo in ('sai', 'pausa') else set())
        if tipo == 'final': feitos = set(range(6))
        for j in range(6):
            T, c = self.capa(j, j in feitos)
            P['thumbs'][j] = (self.pedido(T, c, PW // F_QUADRO, PH // F_QUADRO), j in feitos)
        if tipo == 'inicio' or tipo == 'pausa':
            P['prox'] = 0 if tipo == 'inicio' else i + 1
        if tipo in ('entra', 'sai'):
            e = io(u / d) if tipo == 'entra' else 1 - io(u / d)
            r = [lerp(a, b, e) for a, b in zip(self.slot(i), (0, 0, W, H))]
            f = lerp(F_QUADRO, F_TELA, e)
            T = self.Q[i]['de'] if tipo == 'entra' else self.Q[i]['ate'] - 1 / FPS
            c = self.camera(i, T)
            P['zoom'] = (r, e, self.pedido(T, c, max(8, round(r[2] / f)), max(8, round(r[3] / f))), T)
        if tipo == 'joga':
            T = self.Q[i]['de'] + u
            P['tela'] = (self.pedido(T, self.camera(i, T), W // F_TELA, H // F_TELA), T)
        return P

    # ---------- desenho
    def desenha(self, P, v):
        im = self.fundo.copy()
        tipo, i = P['tipo'], P['i']
        if tipo != 'joga':
            im.alpha_composite(self.header)
            for j in range(6):
                if tipo in ('entra', 'sai') and j == i: continue
                k, feito = P['thumbs'][j]
                lit = tipo == 'final' or P.get('prox') == j
                if tipo == 'final':
                    a = smooth((P['u'] - 0.07 * j) / 0.25)
                    lit = a > 0.5
                img = np.asarray(self.img(k, PW, PH), np.float32) / 255
                img = img * vinheta(PW, PH)
                if not lit: img = apagar(img)
                p = moldura(img, lit, j + 1)
                x, y, _, _ = self.slot(j)
                if lit:
                    im.alpha_composite(sombra(PW, PH), (x - 40 + 10, y - 40 + 14))
                im.alpha_composite(p, (x, y))
        if 'zoom' in P:
            r, e, k, T = P['zoom']
            x, y, w, h = [int(round(a)) for a in r]
            img = np.asarray(self.img(k, w, h), np.float32) / 255 * vinheta(w, h)
            if e < 0.98:
                p = moldura(img, True, i + 1 if e < 0.5 else None)
                if e > 0.6:
                    a = p.getchannel('A'); p.putalpha(a)
            else:
                p = Image.fromarray((img * 255).astype(np.uint8)).convert('RGBA')
            im.alpha_composite(p, (x, y))
        if 'tela' in P:
            k, T = P['tela']
            z, dx, dy = self.impacto(T)
            img = np.asarray(self.img(k, W, H), np.float32) / 255 * vinheta(W, H)
            arr = (img * 255).astype(np.uint8)
            if z > 0.002 or abs(dx) + abs(dy) > 0.3:
                s = 1 + z
                M = np.float32([[s, 0, W / 2 * (1 - s) + dx * 2], [0, s, H / 2 * (1 - s) + dy * 2]])
                arr = cv2.warpAffine(arr, M, (W, H), flags=cv2.INTER_NEAREST, borderMode=cv2.BORDER_REPLICATE)
            im.alpha_composite(Image.fromarray(arr).convert('RGBA'))
            self._textos(im, T)
            self._legendas(im, v)
        return im

    def _textos(self, im, T):
        for e in self.eventos:
            if 'texto' not in e: continue
            dur = e.get('dur', 0.9); u = T - e['t']
            if u < 0 or u > dur: continue
            t = onomatopeia_img(e['texto'], e.get('cor', 'amarelo'), e.get('tam', 104))
            esc = back(u / 0.18) * (1 + 0.05 * math.sin(u * 14) * math.exp(-u * 3))
            fim = smooth((u - (dur - 0.15)) / 0.15)
            px, py = e.get('pos', [0.5, 0.35])
            colar(im, t, px * W, py * H, escala=esc * (1 + 0.12 * fim) * 1.05, alfa=1 - fim, rot=e.get('rot', 0))

    def _legendas(self, im, v):
        for tv, dur, texto, leg, _ in self.falas:
            if not leg or not (tv <= v < tv + dur + 0.15): continue
            t = texto_contorno(texto.upper(), 62, (255, 255, 255), borda=7, largura_max=960)
            a = min(1, (v - tv) / 0.08)
            colar(im, t, W / 2, 1640 - t.height / 2, escala=0.92 + 0.08 * min(1, (v - tv) / 0.1), alfa=a)

    # ---------- áudio
    def audio(self, saida):
        n = int(self.total * SR) + SR
        fx = np.zeros(n, np.float32); vz = np.zeros(n, np.float32)

        def put(buf, t, x, g):
            i = int(max(0, t) * SR); j = min(n, i + len(x)); buf[i:j] += x[:j - i] * g
        for e in self.eventos:
            if 'som' in e: put(fx, self.v_de(e['t']) - 0.03, ler_wav(som(e['som'])), e.get('volume', 0.9))
        zas, sw = ler_wav(som('zas')), ler_wav(som('swoosh'))
        for tipo, i, v0, d in self.seg:
            if tipo == 'entra': put(fx, v0 - 0.02, zas, 0.45)
            if tipo == 'sai': put(fx, v0, sw, 0.25)
        for tv, dur, _, _, p in self.falas: put(vz, tv, ler_wav(p), 1.0)
        tr = self.ep.get('trilha', {}); mus = np.zeros(n, np.float32)
        if tr.get('arquivo'):
            m = ler_wav(som(tr['arquivo']))
            mus = np.tile(m, n // len(m) + 1)[:n] * tr.get('volume', 0.3)
            gate = np.ones(n, np.float32); fd = int(0.1 * SR)
            for a, b in tr.get('silencio', []):
                ia, ib = int(self.v_de(a) * SR), int(self.v_de(b) * SR)
                gate[ia:ib] = 0
                gate[max(0, ia - fd):ia] = np.linspace(1, 0, ia - max(0, ia - fd))
                gate[ib:ib + fd] = np.linspace(0, 1, len(gate[ib:ib + fd]))
            env = np.convolve(np.abs(fx * 0.6 + vz), np.ones(int(0.25 * SR)) / int(0.25 * SR), mode='same')
            mus = mus * gate * (1 - 0.65 * np.clip(env / 0.08, 0, 1))
            fim = int(self.total * SR); fd = int(0.6 * SR); mus[fim - fd:fim] *= np.linspace(1, 0, fd)
        mix = (fx + vz * 1.1 + mus)[:int(self.total * SR)]
        pk = np.max(np.abs(mix))
        if pk > 0.95: mix = mix / pk * 0.95
        with wave.open(saida, 'wb') as w:
            w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
            w.writeframes(np.repeat((mix * 32767).astype('<i2')[:, None], 2, axis=1).tobytes())

    def quadros_chave(self):
        L = []
        for tipo, i, v0, d in self.seg:
            if tipo == 'joga': L.append((v0, 'quadro %d em tela cheia: %s' % (i + 1, self.Q[i].get('nome', ''))))
            if tipo == 'inicio': L.append((v0, 'página com as 6 tirinhas'))
            if tipo == 'final': L.append((v0, 'página final, os 6 acesos'))
        for e in self.eventos:
            if 'texto' in e: L.append((self.v_de(e['t']), '  %s (som %s)' % (e['texto'], e.get('som', '-'))))
        for tv, dur, texto, _, _ in self.falas: L.append((tv, '  voz: "%s" (%.1f s)' % (texto, dur)))
        L.append((self.total, 'fim'))
        return '\n'.join('%6.2f s  %s' % x for x in sorted(L))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('roteiro'); ap.add_argument('--saida'); ap.add_argument('--quadros')
    a = ap.parse_args()
    ep = Ep(a.roteiro)
    nome = os.path.splitext(os.path.basename(a.roteiro))[0]
    pasta = os.path.join(ESE, 'saida'); os.makedirs(pasta, exist_ok=True)
    if a.quadros:
        vs = [float(s) for s in a.quadros.split(',')]
        planos = [ep.plano(v) for v in vs]
        ep.renderizar_pedidos()
        for v, P in zip(vs, planos):
            p = os.path.join(pasta, '%s_%05.2fs.png' % (nome, v)); ep.desenha(P, v).convert('RGB').save(p); print(p)
        return
    nf = int(round(ep.total * FPS))
    planos = [ep.plano(f / FPS) for f in range(nf)]
    ep.renderizar_pedidos()
    out = a.saida or os.path.join(pasta, nome + '.mp4')
    wav = os.path.join(CACHE, nome + '_mix.wav'); ep.audio(wav)
    cmd = ['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '%dx%d' % (W, H), '-r', str(FPS),
           '-i', '-', '-i', wav, '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p',
           '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out]
    pr = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for f, P in enumerate(planos):
        pr.stdin.write(ep.desenha(P, f / FPS).convert('RGB').tobytes())
        if f % 96 == 0: print('montando %d/%d' % (f, nf), flush=True)
    pr.stdin.close(); pr.wait()
    lista = out.replace('.mp4', '_quadros_chave.txt')
    open(lista, 'w', encoding='utf-8').write(ep.quadros_chave() + '\n')
    print(out); print(lista)


if __name__ == '__main__':
    main()
