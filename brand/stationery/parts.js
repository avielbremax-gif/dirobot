const P={
wa:'M12 2a10 10 0 00-8.6 15.1L2 22l5-1.3A10 10 0 1012 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-3.9-4.7-4.1-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.3 0 .5l-.3.5-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.1.1.6-.1 1.2z',
web:'M12 2a10 10 0 100 20 10 10 0 000-20zm6.9 6h-2.9a15.7 15.7 0 00-1.4-3.6A8 8 0 0118.9 8zM12 4a14 14 0 011.9 4h-3.8A14 14 0 0112 4zM4.3 14a8.2 8.2 0 010-4h3.4a16.5 16.5 0 000 4zm.8 2h2.9a15.7 15.7 0 001.4 3.6A8 8 0 015.1 16zM8 8H5.1a8 8 0 014.3-3.6A15.7 15.7 0 008 8zm4 12a14 14 0 01-1.9-4h3.8A14 14 0 0112 20zm2.3-6H9.7a14.7 14.7 0 010-4h4.6a14.7 14.7 0 010 4zm.3 5.6a15.7 15.7 0 001.4-3.6h2.9a8 8 0 01-4.3 3.6zm1.7-5.6a16.5 16.5 0 000-4h3.4a8.2 8.2 0 010 4z',
pin:'M12 2a7 7 0 00-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 00-7-7zm0 9.5A2.5 2.5 0 1112 6a2.5 2.5 0 010 5.5z'};
const ic=(k,s,fill='#141414')=>`<span class="ic foil" style="width:${s}px;height:${s}px"><svg viewBox="0 0 24 24" style="width:${s*.52}px;height:${s*.52}px"><path fill="${fill}" d="${P[k]}"/></svg></span>`;
const contacts=(s,fs,color,gap)=>`<div style="display:flex;flex-direction:column;gap:${gap}px;font-family:H;font-weight:300;font-size:${fs}px;color:${color}">
<div style="display:flex;align-items:center;gap:${s*.4}px">${ic('wa',s)}<span class="ltr">053-493-9277</span></div>
<div style="display:flex;align-items:center;gap:${s*.4}px">${ic('web',s)}<span class="ltr">ABHREALESTATE.CO.IL</span></div>
<div style="display:flex;align-items:center;gap:${s*.4}px">${ic('pin',s)}<span>ביתר עילית · ירושלים</span></div></div>`;
module.exports={P,ic,contacts};
