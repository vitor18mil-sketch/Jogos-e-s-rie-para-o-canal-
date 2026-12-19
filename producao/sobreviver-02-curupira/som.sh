#!/bin/sh
# Som do episódio 2 — Como sobreviver ao Curupira (57 s). Só gravações reais CC0/PD + pacote do canal.
# Voz do CapCut entra em 0.3 s, normalizada a -14 LUFS. Créditos: sons/07_curupira_freesound_CC0/CREDITOS.txt
cd "$(dirname "$0")/../.." && S=sons && C=$S/07_curupira_freesound_CC0 && P=producao/sobreviver-02-curupira && D=57
ffmpeg -y -loglevel error -i "$P/narracao_bruta.wav" -af "loudnorm=I=-14:TP=-1.5:LRA=11,adelay=300|300,apad=whole_dur=$D" -ar 48000 -ac 1 "$P/voz_norm.wav"
ffmpeg -y -loglevel error \
 -i "$C/868987_Night_Frogs_and_Crickets_Rorota_Trail_French_Guiana.mp3" \
 -i "$S/03_freesound_CC0_preview/drone_tensao_terror_CC0_freesound.mp3" \
 -i "$C/376809_MUDDY_AND_WET_FOOTSTEPS_wav.mp3" \
 -i "$S/06_piloto_freesound_CC0/260554_Basic_Fire_whoosh.mp3" \
 -i "$S/04_seus_sons_ja_prontos/sfx_universo_carimbo_1_pesado.mp3" \
 -i "$S/04_seus_sons_ja_prontos/sfx_universo_carimbo_2_medio.mp3" \
 -i "$C/241109_spooky_whistling_mp3.mp3" \
 -i "$C/432141_Rifle_or_shotgun_reload_wav.mp3" \
 -i "$C/117884_Bushes_Rustling_WAV.mp3" \
 -i "$C/231438_hamp_rope_creaks.mp3" \
 -i "$C/465697_Owl_Hoot.mp3" \
 -i "$S/06_piloto_freesound_CC0/22440_Single_Heartbeat_Clean_HQ_BeatSmith_wav.mp3" \
 -i "$S/03_freesound_CC0_preview/estalo_galho_3_CC0_freesound.mp3" \
 -i "$S/04_seus_sons_ja_prontos/sfx_universo_stinger_3_sino_grave.mp3" \
 -i "$S/01_gravacoes_reais_PD-CC0/estalos_ossos_madeira_fogo_PD.mp3" \
 -i "$P/voz_norm.wav" \
 -filter_complex "\
[0:a]atrim=30:90,asetpts=PTS-STARTPTS,volume='0.9*if(between(t,29.8,31.7),0.08,1)*if(between(t,43.6,48.5),0.5,1)*(1-0.4*between(t,35.0,39.5))':eval=frame,afade=t=out:st=55.6:d=1.4[mata];\
[1:a]aloop=loop=-1:size=2e6,atrim=0:$D,asetpts=PTS-STARTPTS,volume='0.35*(1+0.6*between(t,29.8,31.7))*if(between(t,48.5,53.6),0.6,1)':eval=frame,afade=t=out:st=55.5:d=1.5[drone];\
[2:a]atrim=2:6,asetpts=PTS-STARTPTS,volume=5,asplit=4[pa][pb][pc][pd];\
[pa]afade=t=in:d=0.3,afade=t=out:st=3.2:d=0.4,adelay=11900|11900[st1];\
[pb]atrim=0:2.5,afade=t=out:st=2.1:d=0.4,adelay=15300|15300[st2];\
[pc]atrim=0:3,afade=t=out:st=2.6:d=0.4,adelay=24000|24000[st3];\
[pd]asetrate=48000*1.6,aresample=48000,atrim=0:0.9,afade=t=out:st=0.6:d=0.3,volume=1.6,adelay=42700|42700[st4];\
[2:a]atrim=8:11,asetpts=PTS-STARTPTS,asetrate=48000*1.25,aresample=48000,volume=4,afade=t=in:d=0.2,afade=t=out:st=1.9:d=0.3,adelay=6900|6900[cpes];\
[3:a]atrim=0:2.5,asetpts=PTS-STARTPTS,asplit=3[fa][fb][fc];[fa]volume=1.2,adelay=3600|3600[fogo1];[fb]volume=0.9,adelay=10600|10600[fogo2];[fc]volume=1.1,adelay=55600|55600[fogo3];\
[4:a]asplit=5[k1][k2][k3][k4][k5];[k1]adelay=13980|13980[c0];[k2]adelay=15260|15260[c1];[k3]adelay=24000|24000[c2];[k4]adelay=31680|31680[c3];[k5]adelay=43980|43980[c4];\
[5:a]volume=0.9,asplit=3[m1][m2][m3];[m1]adelay=49060|49060[n1];[m2]adelay=50620|50620[n2];[m3]adelay=52240|52240[n3];\
[6:a]atrim=0.2:2.8,asetpts=PTS-STARTPTS,afade=t=in:d=0.2,afade=t=out:st=2.1:d=0.5,volume=0.9,aecho=0.8:0.6:220:0.3,adelay=32500|32500[assobio];\
[6:a]atrim=3.4:4.8,asetpts=PTS-STARTPTS,lowpass=f=1800,afade=t=in:d=0.2,afade=t=out:st=1.0:d=0.4,volume=0.35,aecho=0.8:0.7:300:0.4,adelay=1500|1500[assobio0];\
[7:a]volume=1.3,adelay=25200|25200[arma];\
[8:a]atrim=3:6,asetpts=PTS-STARTPTS,volume=2.5,asplit=2[ma][mb];[ma]afade=t=in:d=0.3,afade=t=out:st=1.5:d=0.3,atrim=0:1.8,adelay=19700|19700[mato1];[mb]atrim=0:1.2,afade=t=out:st=0.9:d=0.3,adelay=42700|42700[mato2];\
[9:a]atrim=12:16,asetpts=PTS-STARTPTS,volume=7,afade=t=in:d=0.3,afade=t=out:st=3.5:d=0.5,adelay=35150|35150[cipo];\
[9:a]atrim=40:42.5,asetpts=PTS-STARTPTS,volume=6,afade=t=in:d=0.2,afade=t=out:st=2.0:d=0.5,adelay=39800|39800[desata];\
[10:a]volume=0.5,asplit=2[o1][o2];[o1]adelay=22200|22200[coruja1];[o2]volume=0.6,lowpass=f=1200,adelay=45200|45200[coruja2];\
[11:a]volume=1.5,asplit=3[h1][h2][h3];[h1]adelay=29800|29800[co1];[h2]adelay=30450|30450[co2];[h3]adelay=31100|31100[co3];\
[12:a]volume=0.8,asplit=2[e1][e2];[e1]adelay=28850|28850[galho1];[e2]volume=0.6,adelay=19650|19650[galho2];\
[13:a]volume=0.55,adelay=29900|29900[sino];\
[14:a]atrim=2:4.5,asetpts=PTS-STARTPTS,volume=0.6,afade=t=in:d=0.3,afade=t=out:st=2.0:d=0.5,adelay=3700|3700[estala];\
[mata][drone][st1][st2][st3][st4][cpes][fogo1][fogo2][fogo3][c0][c1][c2][c3][c4][n1][n2][n3][assobio][assobio0][arma][mato1][mato2][cipo][desata][coruja1][coruja2][co1][co2][co3][galho1][galho2][sino][estala]amix=inputs=34:normalize=0,atrim=0:$D[bgraw];\
[15:a]asplit=2[v][sc];[bgraw][sc]sidechaincompress=threshold=0.03:ratio=5:attack=20:release=300[bg];\
[bg][v]amix=inputs=2:normalize=0:weights=0.7 1.0,atrim=0:$D,alimiter=limit=0.89,loudnorm=I=-14:TP=-1.5:LRA=11,volume=0.2dB,alimiter=limit=0.89:level=false,afade=t=out:st=56.3:d=0.7[out]" \
 -map "[out]" -ar 48000 -ac 2 "$P/som.wav"
