import render as R
from render import *
def card(out,num,title,sub,dur=2.8):
    e=R.Enc(out);n=int(dur*FPS)
    for i in range(n):
        t=i/FPS;im,d=canvas();a=seg(t,0,.4)*(1-seg(t,dur-.4,dur));grid(d,a)
        text(d,'LA LEÇON DE ROXY  #'+str(num),640,300,26,PK,a)
        text(d,title,640,360,52,YE,a*seg(t,.2,.7))
        text(d,sub,640,415,20,WH,a*seg(t,.5,1),f=FX)
        e.put(im.reduce(SS))
    e.close()
card('c1.mp4',1,'L\'ASPIRATION','pourquoi la voile avance')
card('c2.mp4',2,'LE DÉCROCHAGE','pourquoi il ne faut pas trop border')
card('c3.mp4',3,'LE COUPLE','comment la voile fait tourner la planche')
