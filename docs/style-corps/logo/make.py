import math
font_url='package/files/lilita-one-latin-400-normal.woff2'
def rays(cx,cy,n=20,r=900,c='#F7C1B4'):
    out=[]
    for i in range(n):
        a1=2*math.pi*i/n; a2=a1+math.pi/n
        out.append(f'<path d="M{cx},{cy} L{cx+r*math.cos(a1)},{cy+r*math.sin(a1)} L{cx+r*math.cos(a2)},{cy+r*math.sin(a2)}Z" fill="{c}"/>')
    return ''.join(out)
lobes=[(445,420,125),(580,420,125),(345,480,110),(680,480,110),(290,570,90),(735,570,90),(380,615,110),(512,625,115),(645,615,110),(512,520,150)]
def brain(dx=0,dy=0):
    st=''.join(f'<circle cx="{x+dx}" cy="{y+dy}" r="{r}" fill="#1b1b1b" stroke="#1b1b1b" stroke-width="28"/>' for x,y,r in lobes)
    fi=''.join(f'<circle cx="{x+dx}" cy="{y+dy}" r="{r}" fill="#F5A3B5"/>' for x,y,r in lobes)
    folds='''<g fill="none" stroke="#D9768F" stroke-width="11" stroke-linecap="round">
    <path d="M512 300 C495 330 530 345 512 375 C495 400 525 410 512 430"/>
    <path d="M400 330 C430 345 410 370 440 380"/><path d="M625 330 C595 345 615 370 585 380"/>
    <path d="M300 430 C330 420 330 455 360 445"/><path d="M725 430 C695 420 695 455 665 445"/>
    <path d="M255 560 C285 545 300 580 325 565"/><path d="M770 560 C740 545 725 580 700 565"/>
    <path d="M330 660 C360 680 380 655 410 680"/><path d="M695 660 C665 680 645 655 615 680"/>
    <path d="M470 700 C495 715 530 715 555 700"/></g>'''
    return f'<g transform="translate({dx},{dy})">{st}{fi}{folds}</g>'.replace(f'<g transform="translate({dx},{dy})">','<g>')
def face():
    return '''
    <ellipse cx="455" cy="500" rx="52" ry="62" fill="#fff" stroke="#1b1b1b" stroke-width="10"/>
    <ellipse cx="580" cy="500" rx="52" ry="62" fill="#fff" stroke="#1b1b1b" stroke-width="10"/>
    <circle cx="470" cy="515" r="26" fill="#1b1b1b"/><circle cx="595" cy="515" r="26" fill="#1b1b1b"/>
    <circle cx="479" cy="505" r="9" fill="#fff"/><circle cx="604" cy="505" r="9" fill="#fff"/>
    <clipPath id="e1"><ellipse cx="455" cy="500" rx="47" ry="57"/></clipPath><clipPath id="e2"><ellipse cx="580" cy="500" rx="47" ry="57"/></clipPath>
    <rect x="400" y="430" width="110" height="58" fill="#F5A3B5" clip-path="url(#e1)"/><rect x="525" y="430" width="110" height="58" fill="#F5A3B5" clip-path="url(#e2)"/>
    <path d="M405 488 L505 482" stroke="#1b1b1b" stroke-width="10" stroke-linecap="round"/><path d="M530 482 L630 488" stroke="#1b1b1b" stroke-width="10" stroke-linecap="round"/>
    <path d="M405 425 Q440 405 490 420" fill="none" stroke="#1b1b1b" stroke-width="11" stroke-linecap="round"/><path d="M545 412 Q590 395 630 418" fill="none" stroke="#1b1b1b" stroke-width="11" stroke-linecap="round"/>
    <ellipse cx="395" cy="590" rx="34" ry="20" fill="#F0607F" opacity=".55"/>
    <ellipse cx="655" cy="590" rx="34" ry="20" fill="#F0607F" opacity=".55"/>
    <!-- long nez de menteur -->
    <path d="M500 548 C600 548 720 548 800 556 A18 18 0 0 1 800 590 C720 596 600 600 500 606 Z" fill="#F08DA5"/>
    <path d="M508 548 C600 548 720 548 800 556 A18 18 0 0 1 800 590 C720 596 600 600 508 606" fill="none" stroke="#1b1b1b" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M560 564 L760 566" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".6"/>
    <!-- sourire en coin -->
    <path d="M440 640 Q500 680 575 632" fill="none" stroke="#1b1b1b" stroke-width="12" stroke-linecap="round"/>
    <path d="M568 622 L585 640" stroke="#1b1b1b" stroke-width="10" stroke-linecap="round"/>
    <!-- etincelles -->
    <g fill="#FFD23F" stroke="#1b1b1b" stroke-width="7" stroke-linejoin="round">
    <path d="M830 470 l12 26 26 12 -26 12 -12 26 -12 -26 -26 -12 26 -12z"/>
    <path d="M215 380 l9 19 19 9 -19 9 -9 19 -9 -19 -19 -9 19 -9z"/></g>'''
def svg(with_text):
    t=''
    if with_text:
        t='''<rect x="300" y="700" width="424" height="58" rx="10" fill="#fff" stroke="#1b1b1b" stroke-width="7"/>
        <text x="512" y="741" text-anchor="middle" font-family="L" font-size="36" fill="#1b1b1b" letter-spacing="2">LE CORPS EXPLIQUÉ</text>
        <text x="512" y="880" text-anchor="middle" font-family="L" font-size="112" fill="#fff" stroke="#1b1b1b" stroke-width="22" paint-order="stroke" stroke-linejoin="round">TON CORPS</text>
        <text x="512" y="985" text-anchor="middle" font-family="L" font-size="112" fill="#FFD23F" stroke="#1b1b1b" stroke-width="22" paint-order="stroke" stroke-linejoin="round">MENT</text>'''
        bshift='translate(102,25) scale(0.8)'
    else:
        bshift='translate(0,0)'
    return f'''<!DOCTYPE html><html><head><style>@font-face{{font-family:L;src:url({font_url})}}body{{margin:0}}</style></head><body>
<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
<defs><clipPath id="c"><circle cx="512" cy="512" r="512"/></clipPath></defs>
<g clip-path="url(#c)"><rect width="1024" height="1024" fill="#FBDCD2"/>{rays(512,520)}
<g transform="{bshift}">{brain()}{face()}</g>{t}</g>
</svg></body></html>'''
open('logo.html','w').write(svg(True)); open('pp.html','w').write(svg(False))
