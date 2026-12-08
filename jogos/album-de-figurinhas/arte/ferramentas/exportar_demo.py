src=open('video.py').read().split('# ---------- gravação ----------')[0]
exec(src)
D='demo/img/'
RUA.save(D+'rua.png');FA.save(D+'fachada_aberta.png');FN.save(D+'fachada_noite.png');IB.save(D+'loja.png')
PB.save(D+'pb_cheia.png');PBV.save(D+'pb_vazia.png');CX.save(D+'caixa.png');VA.save(D+'vassoura.png')
for n in ['balcao','pote1','banquinho','fruteira','saco_branco','saco_azul','saco_vermelho','caixa1','caixa4']:
    L('f7/'+n+'.png').save(D+n+'.png')
for k,fr in A.items():
    for i,im in enumerate(fr): im.save(f'{D}k_{k}_{i}.png')
VF.save(D+'k_vf_0.png');esp(VF).save(D+'k_vf_1.png');VC.save(D+'k_vc_0.png');esp(VC).save(D+'k_vc_1.png');REPOR.save(D+'k_repor_0.png')
import os;print(len(os.listdir(D)),'arquivos')
