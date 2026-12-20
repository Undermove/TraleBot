# Фоны историй на слух

Все фоны синтезированы нами ffmpeg-фильтрами (никаких чужих записей). Лицензия: CC0 1.0 (сделано нами, TraleBot).
Пересобрать: `node scripts/audio/gen-clips.mjs --make-beds --force` (рецепты — `BEDS` в scripts/audio/gen-clips.mjs).
Каждый фон: `ffmpeg <команда ниже> x.wav` → громкость к −30 LUFS (`volume=…dB` по замеру ebur128) → AAC моно 48k. Конец петли бесшовно переходит в начало (первые F секунд смешаны с хвостом).

## train.m4a — CC0, сделано нами

гул вагона (коричневый шум ниже 250 Гц, медленная волна) + стук колёс «та-дам» каждые 1.05 с (шумовые щелчки, ниже 700 Гц); петля кратна такту. Длина 26.25 с.

```
ffmpeg -f lavfi -i anoisesrc=d=28.35:c=brown:r=44100:a=0.7:seed=11 -f lavfi -i "aevalsrc='(random(0)*2-1)*(exp(-38*mod(t,1.05))*(1-exp(-600*mod(t,1.05)))+0.8*exp(-38*mod(t+0.88,1.05))*(1-exp(-600*mod(t+0.88,1.05))))':s=44100:d=28.35" -filter_complex "[0:a]lowpass=f=250,tremolo=f=0.35:d=0.15,volume=1.0[a];[1:a]lowpass=f=700,lowpass=f=900,highpass=f=60,volume=0.6[b];[a][b]amix=inputs=2:normalize=0[x];[x]asplit=3[x1][x2][x3];[x1]atrim=0:2.1,asetpts=PTS-STARTPTS,afade=t=in:d=2.1:curve=qsin[h1];[x2]atrim=26.25:28.35,asetpts=PTS-STARTPTS,afade=t=out:d=2.1:curve=qsin[h2];[h1][h2]amix=inputs=2:normalize=0[head];[x3]atrim=2.1:26.25,asetpts=PTS-STARTPTS[mid];[head][mid]concat=n=2:v=0:a=1[y]" -map "[y]" -ac 1 -ar 44100 train.wav
```

## yard.m4a — CC0, сделано нами

далёкий город (розовый шум 80–900 Гц) + две птицы: трели синусом с глиссандо вверх раз в 3.7 и 5.3 с. Длина 26 с.

```
ffmpeg -f lavfi -i anoisesrc=d=28:c=pink:r=44100:a=0.4:seed=21 -f lavfi -i "aevalsrc='0.5*(st(0,mod(t+0.3,3.7));st(1,mod(ld(0),0.14));lt(ld(0),0.42)*lt(ld(1),0.08)*pow(sin(PI*ld(1)/0.08),2)*sin(2*PI*(3300*ld(1)+9000*ld(1)*ld(1))))+0.35*(st(0,mod(t+1.9,5.3));st(1,mod(ld(0),0.12));lt(ld(0),0.48)*lt(ld(1),0.08)*pow(sin(PI*ld(1)/0.08),2)*sin(2*PI*(4200*ld(1)+-7000*ld(1)*ld(1))))':s=44100:d=28" -filter_complex "[0:a]highpass=f=80,lowpass=f=900,volume=1.0[a];[1:a]volume=0.12[b];[a][b]amix=inputs=2:normalize=0[x];[x]asplit=3[x1][x2][x3];[x1]atrim=0:2,asetpts=PTS-STARTPTS,afade=t=in:d=2:curve=qsin[h1];[x2]atrim=26:28,asetpts=PTS-STARTPTS,afade=t=out:d=2:curve=qsin[h2];[h1][h2]amix=inputs=2:normalize=0[head];[x3]atrim=2:26,asetpts=PTS-STARTPTS[mid];[head][mid]concat=n=2:v=0:a=1[y]" -map "[y]" -ac 1 -ar 44100 yard.wav
```

## village.m4a — CC0, сделано нами

ветер (коричневый шум ниже 500 Гц, медленная волна) + три птицы: трели с глиссандо вверх и вниз раз в 2.9, 4.1 и 6.7 с. Длина 26 с.

```
ffmpeg -f lavfi -i anoisesrc=d=28:c=brown:r=44100:a=0.6:seed=31 -f lavfi -i "aevalsrc='0.45*(st(0,mod(t+0.2,2.9));st(1,mod(ld(0),0.14));lt(ld(0),0.42)*lt(ld(1),0.08)*pow(sin(PI*ld(1)/0.08),2)*sin(2*PI*(3600*ld(1)+8000*ld(1)*ld(1))))+0.35*(st(0,mod(t+1.1,4.1));st(1,mod(ld(0),0.1));lt(ld(0),0.50)*lt(ld(1),0.08)*pow(sin(PI*ld(1)/0.08),2)*sin(2*PI*(4800*ld(1)+-9000*ld(1)*ld(1))))+0.3*(st(0,mod(t+2.7,6.7));st(1,mod(ld(0),0.2));lt(ld(0),0.40)*lt(ld(1),0.08)*pow(sin(PI*ld(1)/0.08),2)*sin(2*PI*(2900*ld(1)+6000*ld(1)*ld(1))))':s=44100:d=28" -filter_complex "[0:a]lowpass=f=500,tremolo=f=0.12:d=0.5,volume=1.0[a];[1:a]volume=0.14[b];[a][b]amix=inputs=2:normalize=0[x];[x]asplit=3[x1][x2][x3];[x1]atrim=0:2,asetpts=PTS-STARTPTS,afade=t=in:d=2:curve=qsin[h1];[x2]atrim=26:28,asetpts=PTS-STARTPTS,afade=t=out:d=2:curve=qsin[h2];[h1][h2]amix=inputs=2:normalize=0[head];[x3]atrim=2:26,asetpts=PTS-STARTPTS[mid];[head][mid]concat=n=2:v=0:a=1[y]" -map "[y]" -ac 1 -ar 44100 village.wav
```

## cafe.m4a — CC0, сделано нами

гомон зала (розовый шум 200–1100 Гц с медленной волной) + редкий звон чашек раз в 4.3 и 6.7 с. Длина 26 с.

```
ffmpeg -f lavfi -i anoisesrc=d=28:c=pink:r=44100:a=0.5:seed=41 -f lavfi -i "aevalsrc='0.5*(st(0,mod(t+0.5,4.3));exp(-28*ld(0))*(1-exp(-2500*ld(0)))*(sin(2*PI*3150*t)+0.55*sin(2*PI*4757*t)+0.3*sin(2*PI*6899*t)))+0.4*(st(0,mod(t+2.2,6.7));exp(-34*ld(0))*(1-exp(-2500*ld(0)))*(sin(2*PI*2480*t)+0.55*sin(2*PI*3745*t)+0.3*sin(2*PI*5431*t)))':s=44100:d=28" -filter_complex "[0:a]highpass=f=200,lowpass=f=1100,tremolo=f=1.3:d=0.25,volume=1.0[a];[1:a]volume=0.05[b];[a][b]amix=inputs=2:normalize=0[x];[x]asplit=3[x1][x2][x3];[x1]atrim=0:2,asetpts=PTS-STARTPTS,afade=t=in:d=2:curve=qsin[h1];[x2]atrim=26:28,asetpts=PTS-STARTPTS,afade=t=out:d=2:curve=qsin[h2];[h1][h2]amix=inputs=2:normalize=0[head];[x3]atrim=2:26,asetpts=PTS-STARTPTS[mid];[head][mid]concat=n=2:v=0:a=1[y]" -map "[y]" -ac 1 -ar 44100 cafe.wav
```

## kitchen.m4a — CC0, сделано нами

гул холодильника (синус 100+200 Гц) + тихий шум ниже 1500 Гц + ложка о чашку раз в 5.1 и 8.3 с. Длина 26 с.

```
ffmpeg -f lavfi -i anoisesrc=d=28:c=pink:r=44100:a=0.3:seed=51 -f lavfi -i "aevalsrc='0.05*sin(2*PI*100*t)+0.025*sin(2*PI*200*t)':s=44100:d=28" -f lavfi -i "aevalsrc='0.5*(st(0,mod(t+1,5.1));exp(-40*ld(0))*(1-exp(-2500*ld(0)))*(sin(2*PI*2600*t)+0.55*sin(2*PI*3926*t)+0.3*sin(2*PI*5694*t)))+0.4*(st(0,mod(t+3.3,8.3));exp(-36*ld(0))*(1-exp(-2500*ld(0)))*(sin(2*PI*3700*t)+0.55*sin(2*PI*5587*t)+0.3*sin(2*PI*8103*t)))':s=44100:d=28" -filter_complex "[0:a]highpass=f=60,lowpass=f=1500,volume=1.0[a];[1:a]volume=1.0[h];[2:a]volume=0.05[c];[a][h][c]amix=inputs=3:normalize=0[x];[x]asplit=3[x1][x2][x3];[x1]atrim=0:2,asetpts=PTS-STARTPTS,afade=t=in:d=2:curve=qsin[h1];[x2]atrim=26:28,asetpts=PTS-STARTPTS,afade=t=out:d=2:curve=qsin[h2];[h1][h2]amix=inputs=2:normalize=0[head];[x3]atrim=2:26,asetpts=PTS-STARTPTS[mid];[head][mid]concat=n=2:v=0:a=1[y]" -map "[y]" -ac 1 -ar 44100 kitchen.wav
```

## rain.m4a — CC0, сделано нами

шелест дождя (розовый шум 400–6000 Гц) + редкие капли: короткие падающие тоны раз в 1.31, 1.87 и 2.53 с. Длина 26 с.

```
ffmpeg -f lavfi -i anoisesrc=d=28:c=pink:r=44100:a=0.5:seed=61 -f lavfi -i "aevalsrc='0.5*(st(0,mod(t+0,1.31));exp(-70*ld(0))*(1-exp(-4000*ld(0)))*sin(2*PI*(1900*ld(0)-3800*ld(0)*ld(0))))+0.4*(st(0,mod(t+0.4,1.87));exp(-70*ld(0))*(1-exp(-4000*ld(0)))*sin(2*PI*(2600*ld(0)-5200*ld(0)*ld(0))))+0.35*(st(0,mod(t+0.9,2.53));exp(-70*ld(0))*(1-exp(-4000*ld(0)))*sin(2*PI*(1500*ld(0)-3000*ld(0)*ld(0))))':s=44100:d=28" -filter_complex "[0:a]highpass=f=400,lowpass=f=6000,volume=1.0[a];[1:a]volume=0.08[b];[a][b]amix=inputs=2:normalize=0[x];[x]asplit=3[x1][x2][x3];[x1]atrim=0:2,asetpts=PTS-STARTPTS,afade=t=in:d=2:curve=qsin[h1];[x2]atrim=26:28,asetpts=PTS-STARTPTS,afade=t=out:d=2:curve=qsin[h2];[h1][h2]amix=inputs=2:normalize=0[head];[x3]atrim=2:26,asetpts=PTS-STARTPTS[mid];[head][mid]concat=n=2:v=0:a=1[y]" -map "[y]" -ac 1 -ar 44100 rain.wav
```
