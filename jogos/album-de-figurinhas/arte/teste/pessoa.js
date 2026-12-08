function pessoa(c,x,y,dir,fr,o){
  const L=o.alt||0,b=(fr===1||fr===3)?-1:0,l1=fr===1?1:0,l2=fr===3?1:0,sw=fr===1?1:fr===3?-1:0,k='#2b1d14',hy=y-19-L+b;
  P(c,'rgba(0,0,0,.25)',x-5,y-1,10,2);
  P(c,k,x-4,y-6-L-l1,4,6+L);P(c,k,x,y-6-L-l2,4,6+L);P(c,k,x-5,y-13-L+b,10,8);P(c,k,x-5,hy-1,10,8);
  P(c,o.perna||o.pele,x-3,y-5-L-l1,2,4+L);P(c,o.perna||o.pele,x+1,y-5-L-l2,2,4+L);P(c,o.tenis,x-3,y-1-l1,2,1);P(c,o.tenis,x+1,y-1-l2,2,1);
  P(c,o.short,x-4,y-7-L+b,8,2);P(c,o.camisa,x-4,y-12-L+b,8,5);if(o.listra)P(c,o.listra,x-4,y-10-L+b,8,1);if(o.avental&&dir!==1)P(c,'#fff',x-2,y-11-L+b,4,6);
  if(dir<2){P(c,k,x-6,y-12-L+b+sw,2,5);P(c,k,x+4,y-12-L+b-sw,2,5);P(c,o.pele,x-5,y-11-L+b+sw,1,3);P(c,o.pele,x+4,y-11-L+b-sw,1,3)}
  else{const ax=dir===2?x-1:x;P(c,k,ax-1,y-12-L+b,3,6);P(c,o.pele,ax,y-11-L+b+sw,1,4)}
  P(c,o.pele,x-4,hy,8,6);
  if(dir===1)P(c,o.cabelo,x-4,hy,8,6);
  else{P(c,o.cabelo,x-4,hy,8,2);if(dir===0){P(c,o.cabelo,x-4,hy+2,1,2);P(c,o.cabelo,x+3,hy+2,1,2);P(c,k,x-2,hy+3,1,2);P(c,k,x+1,hy+3,1,2);P(c,'#f59a8c',x-3,hy+5,1,1);P(c,'#f59a8c',x+2,hy+5,1,1)}
    else if(dir===2){P(c,o.cabelo,x,hy+2,4,3);P(c,k,x-3,hy+3,1,2)}else{P(c,o.cabelo,x-4,hy+2,4,3);P(c,k,x+2,hy+3,1,2)}}
  if(o.longo){if(dir===1)P(c,o.cabelo,x-4,hy+6,8,2);else{P(c,k,x-6,hy+1,2,7);P(c,o.cabelo,x-5,hy+1,1,6);P(c,k,x+4,hy+1,2,7);P(c,o.cabelo,x+4,hy+1,1,6)}}
  if(o.coque){P(c,k,x-3,hy-3,6,3);P(c,o.cabelo,x-2,hy-2,4,2)}
}
