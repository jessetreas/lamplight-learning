import importlib, math
def cr(pts, n=8):
    """Catmull-Rom through points; 'c' points are corners (curve breaks there)."""
    segs=[]; cur=[]
    for p in pts:
        cur.append(p[:2])
        if len(p)>2: segs.append(cur); cur=[p[:2]]
    segs.append(cur)
    out=[]
    for s in segs:
        if len(s)<2: continue
        P=[s[0]]+s+[s[-1]]
        for i in range(1,len(P)-2):
            p0,p1,p2,p3=P[i-1],P[i],P[i+1],P[i+2]
            for k in range(n):
                t=k/n; t2=t*t; t3=t2*t
                out.append(tuple(0.5*((2*p1[j])+(-p0[j]+p2[j])*t+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*t2+(-p0[j]+3*p1[j]-3*p2[j]+p3[j])*t3) for j in (0,1)))
        out.append(tuple(s[-1]))
    # drop duplicate consecutive
    o=[out[0]]
    for q in out[1:]:
        if abs(q[0]-o[-1][0])+abs(q[1]-o[-1][1])>1e-4: o.append(q)
    return o
def glyph(G,ch):
    a,strokes=G[ch]
    return a,[cr(s) if len(s)>2 else [p[:2] for p in s] for s in strokes]
def word(G,text,lean=0.2):
    main=[];after=[];x=0;prev=True
    for ch in text:
        if ch==' ': x+=0.55; prev=True; continue
        a,ss=glyph(G,ch)
        for i,s in enumerate(ss):
            s=[(p[0]+x,p[1]) for p in s]
            if i>0 and (len(s)<3 or ch in 'tx'): after.append(s); continue
            if i==0 and not prev and main:
                last=main[-1][-1]
                if abs(s[0][0]-last[0])<0.25 and abs(s[0][1]-last[1])<0.6:
                    k=0
                    if ch in 'befhkl' and last[1]<0.7:
                        while k<len(s)-1 and s[k][0]-x<0.12: k+=1
                    else:
                        while k<len(s)-1 and s[k][1]>last[1]+0.06: k+=1
                    main[-1]=main[-1]+s[k:]; continue
            main.append(s)
        prev=False; x+=a
    sh=lambda st:[(p[0]+lean*(1-p[1]),p[1]) for p in st]
    return [sh(s) for s in main+after]
def sheet(rows, path, sc=90, W=1700):
    import cairocffi as c
    H=40+len(rows)*int(sc*1.75)
    S=c.ImageSurface(c.FORMAT_RGB24,W,H);x=c.Context(S);x.set_source_rgb(1,1,1);x.paint()
    for r,(label,strokes) in enumerate(rows):
        oy=30+r*int(sc*1.75)
        x.set_source_rgb(.75,.75,.9);x.set_line_width(1)
        for yy in (0,.5,1):x.move_to(0,oy+yy*sc);x.line_to(W,oy+yy*sc);x.stroke()
        x.set_source_rgb(0,0,0);x.set_line_width(3.5);x.set_line_join(1);x.set_line_cap(1)
        for s in strokes:
            for i,p in enumerate(s):(x.move_to if i==0 else x.line_to)(40+p[0]*sc,oy+p[1]*sc)
            x.stroke()
        x.set_source_rgb(.8,0,0)
        for s in strokes[:1]: x.arc(40+s[0][0]*sc,oy+s[0][1]*sc,5,0,6.3); x.fill()
        x.move_to(W-200,oy+sc*0.8);x.set_font_size(22);x.show_text(label)
    S.write_to_png(path)
