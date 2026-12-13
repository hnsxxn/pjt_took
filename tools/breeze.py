"""Generate a soft canopy breeze and distant birdsong without recordings."""
import numpy as np, subprocess
from scipy.signal import butter,sosfilt
rate=24000
rng=np.random.default_rng(74)
t=np.arange(rate*28)/rate
song=np.zeros_like(t)
for f,v in [(360,.09),(1150,.03),(4000,.01)]:
 a=sosfilt(butter(2,[f*.42,f],fs=rate,btype='bandpass',output='sos'),rng.standard_normal(t.size))
 song+=a*v*(1+.25*np.sin(t*1.2)+.32*np.sin(t*.53))
for start in [3,15,21]:
 for i in range(3):
  x=t-start-i*.27
  song+=.009*np.exp(-((x-.09)/.048)**2)*np.sin(6.283*x*(2100+i*190+1250*x+48*np.sin(57*x)))
song*=np.clip(np.minimum(t,28-t),0,1)
subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(rate),'-i','-','-b:a','56k','art/breeze.mp3'],input=song.astype('float32').tobytes(),check=True)
