"""Regenerate the downloadable two-page resume from src/content.mjs via resume.mjs."""
import json
import sys
from pathlib import Path
from html import escape
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, PageBreak, KeepTogether
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
import reportlab

# Embed ReportLab's bundled Vera fonts for consistent PDF rendering.
font_dir = Path(reportlab.__file__).parent / 'fonts'
pdfmetrics.registerFont(TTFont('PortfolioSans', str(font_dir / 'Vera.ttf')))
pdfmetrics.registerFont(TTFont('PortfolioSans-Bold', str(font_dir / 'VeraBd.ttf')))
pdfmetrics.registerFontFamily('PortfolioSans', normal='PortfolioSans', bold='PortfolioSans-Bold', italic='PortfolioSans', boldItalic='PortfolioSans-Bold')

data = json.load(sys.stdin)
profile, projects, skills = data['profile'], data['projects'], data['skills']
root = Path(__file__).resolve().parent.parent
output = root / 'public/assets/augustya-resume.pdf'
ink = colors.HexColor('#14271c')
muted = colors.HexColor('#485b4d')
accent = colors.HexColor('#35613e')
styles = getSampleStyleSheet()
styles.add(ParagraphStyle(name='NameCustom', fontName='PortfolioSans', fontSize=34, leading=39, textColor=ink, spaceAfter=8))
styles.add(ParagraphStyle(name='RoleCustom', fontName='PortfolioSans', fontSize=13, leading=19, textColor=accent, spaceAfter=12))
styles.add(ParagraphStyle(name='SectionCustom', fontName='PortfolioSans-Bold', fontSize=9, leading=13, textColor=accent, spaceBefore=18, spaceAfter=9))
styles.add(ParagraphStyle(name='BodyCustom', fontName='PortfolioSans', fontSize=9.5, leading=14.2, textColor=muted, spaceAfter=8))
styles.add(ParagraphStyle(name='SubCustom', fontName='PortfolioSans-Bold', fontSize=10.3, leading=14, textColor=ink, spaceBefore=8, spaceAfter=5))
styles.add(ParagraphStyle(name='SmallCustom', fontName='PortfolioSans', fontSize=8, leading=11, textColor=muted, spaceAfter=7))

def clean(text):
    return escape(str(text).replace('→', ' to ').replace('–','-').replace('—','-').replace('’',"'").replace('“','"').replace('”','"').replace('≈','Approximately ').replace('·',' | '))

def para(text, style='BodyCustom'):
    return Paragraph(text, styles[style])

def heading(text):
    return para(clean(text.upper()), 'SectionCustom')

story = [para(clean(profile['name']), 'NameCustom'), para(clean(profile['title'])+' | Evidence-grounded AI', 'RoleCustom')]
story.append(para(f'<link href="mailto:{profile["email"]}" color="#35613e">{profile["email"]}</link>  |  <link href="{profile["linkedin"]}" color="#35613e">linkedin.com/in/kumaraugustya</link>', 'SmallCustom'))
if profile.get('github'):
    story.append(para(f'<link href="{clean(profile["github"])}" color="#35613e">{clean(profile["github"])}</link>', 'SmallCustom'))
story += [heading('Profile'), para(clean(profile['bio'])+' '+clean(profile['experience'])+' of professional experience. Hands-on ownership from design and evaluation through deployment readiness, monitoring, and incident investigation.')]
story += [heading('Professional experience'), para('Applied AI Engineer II', 'SubCustom'), para('AI consulting for US healthcare and pharmaceutical organizations. Organization and client names undisclosed.')]
story.append(para('Technical leadership of selected services and workstreams; supervision of two to four colleagues at a time. Six distinct junior colleagues mentored across engagements.'))
for period, text in [('Months 1-8','Patient support features, predictive models, and scoring pipelines under senior review.'),('Months 9-19','Primary engineering responsibility for clinical extraction and reconciliation services.'),('Months 20-29','Retrieval and evaluation engineering for pharmaceutical evidence synthesis.'),('Months 30-35','Selected medical information services, shared evaluation infrastructure, and support for earlier deployments.')]:
    story.append(para(f'<b>{period}:</b> {text}'))
story.append(heading('Selected engineering contributions'))
for p in projects[:2]:
    story.append(KeepTogether([para(clean(p['title']),'SubCustom'),para(clean(p['role'])+'.'),para('<b>'+clean(p['metric'])+'</b> '+clean(p['metricLabel'])+'. '+clean(p['outcomes'][1][0])+' '+clean(p['outcomes'][1][1])+'.'),para(clean(p['evaluation']),'SmallCustom')]))
story += [PageBreak(), para('Augustya', 'RoleCustom'), heading('Selected engineering contributions - continued')]
for p in projects[2:]:
    story.append(KeepTogether([para(clean(p['title']),'SubCustom'),para(clean(p['role'])+'.'),para('<b>'+clean(p['metric'])+'</b> '+clean(p['metricLabel'])+'.'),para(clean(p['evaluation']),'SmallCustom')]))
story.append(heading('Technical toolkit'))
for s in skills:
    story.append(para('<b>'+clean(s['name'])+':</b> '+clean(', '.join(s['items']))+'.'))
story += [heading('Education'),para('<b>'+clean(profile['education'])+'</b><br/>'+clean(profile['educationDetail']))]
story += [heading('Program scope & attribution'),para('Contributed engineering components within workstreams totaling $4.1M, across enterprise programs with $16.6M in combined approved budgets. These figures describe team and program scope, not personal revenue or independently controlled budgets.','SmallCustom'),para('Project results are specific to the evaluated workload. Platform adoption extended to 18 teams through the broader platform team; four reference integrations were directly supported. Clinical interpretation and specialist approval remain with domain specialists.','SmallCustom')]

def footer(canvas, doc):
    canvas.saveState()
    canvas.setStrokeColor(colors.HexColor('#d4ddd0'))
    canvas.line(44, 42, A4[0]-44, 42)
    canvas.setFont('PortfolioSans', 8)
    canvas.setFillColor(muted)
    canvas.drawString(44, 28, 'Augustya | Applied AI Engineer')
    canvas.drawRightString(A4[0]-44, 28, str(doc.page))
    canvas.restoreState()

doc=SimpleDocTemplate(str(output),pagesize=A4,rightMargin=44,leftMargin=44,topMargin=42,bottomMargin=56,title='Augustya - Applied AI Engineer',author='Augustya')
doc.build(story,onFirstPage=footer,onLaterPages=footer)
print('Generated public/assets/augustya-resume.pdf')
