from docx import Document
from docx.shared import Mm, Pt, RGBColor
from docx.oxml.ns import qn
from docx.oxml import parse_xml
import copy
d=Document();s=d.sections[0]
s.page_width,s.page_height=Mm(210),Mm(297)
s.top_margin,s.bottom_margin,s.right_margin,s.left_margin=Mm(46),Mm(30),Mm(22),Mm(22)
s.header_distance=Mm(0);s.footer_distance=Mm(0)
st=d.styles['Normal'];st.font.name='Arial';st.font.size=Pt(11.5);st.font.color.rgb=RGBColor(0x2a,0x2a,0x2a)
rpr=st.element.get_or_add_rPr();rf=rpr.find(qn('w:rFonts'))
for a in ('w:ascii','w:hAnsi','w:cs'): rf.set(qn(a),'Arial')
rpr.append(parse_xml('<w:rtl xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"/>'))
rpr.append(parse_xml('<w:szCs xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" w:val="23"/>'))
ppr=st.element.get_or_add_pPr();ppr.append(parse_xml('<w:bidi xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"/>'))
st.paragraph_format.space_after=Pt(6);st.paragraph_format.line_spacing=1.35
# background image in header, behind text, anchored to page
hp=s.header.paragraphs[0];run=hp.add_run();run.add_picture('letterhead-blank.png',width=Mm(210),height=Mm(297))
inline=run._r.find('.//'+qn('wp:inline'))
ext=inline.find(qn('wp:extent'));docpr=inline.find(qn('wp:docPr'));graphic=inline.find(qn('a:graphic'))
anchor=parse_xml(f'''<wp:anchor xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" distT="0" distB="0" distL="0" distR="0" simplePos="0" relativeHeight="0" behindDoc="1" locked="1" layoutInCell="1" allowOverlap="1">
<wp:simplePos x="0" y="0"/><wp:positionH relativeFrom="page"><wp:posOffset>0</wp:posOffset></wp:positionH><wp:positionV relativeFrom="page"><wp:posOffset>0</wp:posOffset></wp:positionV>
<wp:extent cx="{ext.get('cx')}" cy="{ext.get('cy')}"/><wp:effectExtent l="0" t="0" r="0" b="0"/><wp:wrapNone/>
<wp:docPr id="{docpr.get('id')}" name="ABH letterhead"/><wp:cNvGraphicFramePr/></wp:anchor>''')
anchor.append(copy.deepcopy(graphic))
inline.getparent().replace(inline,anchor)
def p(t='',bold=False,size=None,color=None,align=None,after=None):
    para=d.add_paragraph();r=para.add_run(t);r.bold=bold
    if bold: r._r.get_or_add_rPr().append(parse_xml('<w:bCs xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"/>'))
    if size: r.font.size=Pt(size);r._r.get_or_add_rPr().append(parse_xml(f'<w:szCs xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" w:val="{int(size*2)}"/>'))
    if color: r.font.color.rgb=RGBColor.from_string(color)
    if align=='left': para.paragraph_format.alignment=2  # in bidi paragraph, RIGHT(2) renders at left side
    if after is not None: para.paragraph_format.space_after=Pt(after)
    return para
p('ביתר עילית · תאריך: ____________',color='777777',align='left',after=18)
p('לכבוד',after=0);p('שם הלקוח',bold=True,after=0);p('כתובת',after=18)
p('הנדון: ________________________',bold=True,size=16,color='111111',after=12)
p('שלום רב,')
p('כאן כותבים את גוף המכתב / ההצעה / סיכום הפגישה.')
p('',after=24)
p('בברכה,',after=0);p('אביאל בן הרוש',bold=True,size=14,color='A97B32',after=0);p('ABH REAL ESTATE',color='8F7440')
d.save('ABH-נייר-מכתבים.docx')
