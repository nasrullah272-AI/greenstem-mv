"""Makes the offline Excel class summary (SPEC 18.25), after scripts/toolkit.mjs has written its JSON file:
    python3 scripts/toolkit_xlsx.py /tmp/toolkit.json
Run by hand; the result is committed. Needs openpyxl, which the website itself never uses.
The rules are those of lib/gsca.ts: a total needs five scores AND evidence; averages use complete pairs only."""
import json, sys, os
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.formatting.rule import FormulaRule
from openpyxl.chart import BarChart, Reference
from openpyxl.utils import get_column_letter as L

D = json.load(open(sys.argv[1] if len(sys.argv) > 1 else '/tmp/toolkit.json'))
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'toolkit')
ROWS, FIRST, MIN = 45, 6, 5
W = {
 'ms': dict(sheets=['Panduan', 'Kelas', 'Ringkasan', 'Laporan', 'Contoh'], title='Ringkasan Kelas GSCA', yes='Ya', no='Tidak', done='Lengkap', open='Belum lengkap', nocode='Isi kod',
  how='Cara menggunakan', steps=['Buka helaian Kelas. Isi sel kuning sahaja: kod murid, skor 0 hingga 4, dan Ya atau Tidak untuk bukti.', 'Guna kod seperti M01, bukan nama atau nombor kad pengenalan.', 'Belum ditaksir? Biarkan sel kosong. Jangan isi 0.', 'Pilih Ya hanya jika borang kertas menunjukkan bukti bagi kelima-lima domain.', 'Lihat helaian Ringkasan. Purata dan carta dikira sendiri.', 'Untuk laporan perintis, kongsi helaian Laporan sahaja, sebagai PDF atau cetakan. Fail penuh mengandungi kod murid.'],
  rules='Peraturan', rule=['Tiada bukti, tiada jumlah.', 'Purata menggunakan murid yang lengkap sebelum dan selepas sahaja.', f'Laporan disembunyikan jika kurang daripada {MIN} murid lengkap, supaya seorang murid tidak dapat dikenal pasti. Had ini cadangan.', 'GSCA ialah rangka cadangan yang belum disahkan. Ia bukan instrumen rasmi KPM dan tidak menggantikan PBD.', 'Tanpa kumpulan perbandingan, perubahan skor tidak membuktikan puncanya.'],
  legend='Sel kuning: untuk diisi. Sel lain dikira sendiri.', ex='Contoh satu baris', code='Kod murid', pre='SEBELUM', post='SELEPAS', ev='Bukti ada?', tot='Jumlah / 20', pct='%', chg='Perubahan (mata)', st='Status',
  students='Bilangan murid', matched='Lengkap sebelum dan selepas', comp='Pentaksiran lengkap', avg='Purata sebelum', avg2='Purata selepas', change='Purata perubahan (mata peratusan)', up='Meningkat', same='Tiada perubahan', down='Menurun', dom='Purata mengikut domain (daripada 4)', before='Sebelum', after='Selepas', focus='Domain terendah selepas pelajaran', none='Belum ada', few='Terlalu sedikit', rep='Laporan kelas tanpa nama', repnote='Untuk aturan pelaporan perintis yang dicadangkan. Tiada nama atau kod murid.', cls='Tingkatan', les='Pelajaran atau projek', dt='Tarikh', exnote='SEMUA MURID DAN SKOR DI SINI IALAH REKAAN. Helaian ini hanya untuk melihat cara fail berfungsi.'),
 'en': dict(sheets=['Guide', 'Class', 'Summary', 'Report', 'Example'], title='GSCA Class Summary', yes='Yes', no='No', done='Complete', open='Incomplete', nocode='Add a code',
  how='How to use it', steps=['Open the Class sheet. Fill in the yellow cells only: student code, scores 0 to 4, and Yes or No for evidence.', 'Use a code such as M01, not a name or identity card number.', 'Not assessed? Leave the cell empty. Do not enter 0.', 'Choose Yes only if the paper form shows evidence for all five domains.', 'See the Summary sheet. Averages and the chart are worked out for you.', 'For the pilot report, share the Report sheet only, as a PDF or printout. The full file holds student codes.'],
  rules='Rules', rule=['No evidence, no total.', 'Averages use only students who are complete both before and after.', f'The report is hidden if fewer than {MIN} students are complete, so that no student can be identified. This limit is a proposal.', 'GSCA is a proposed framework that has not been validated. It is not an official KPM instrument and does not replace PBD.', 'Without a comparison group, a change in scores does not prove its cause.'],
  legend='Yellow cells: for you to fill in. The others are worked out.', ex='One example row', code='Student code', pre='BEFORE', post='AFTER', ev='Evidence?', tot='Total / 20', pct='%', chg='Change (points)', st='Status',
  students='Number of students', matched='Complete before and after', comp='Complete assessments', avg='Average before', avg2='Average after', change='Average change (percentage points)', up='Improved', same='No change', down='Declined', dom='Average by domain (out of 4)', before='Before', after='After', focus='Lowest domain after the lesson', none='None yet', few='Too few', rep='Class report without names', repnote='For the proposed pilot reporting arrangement. No student names or codes.', cls='Form', les='Lesson or project', dt='Date', exnote='EVERY STUDENT AND SCORE HERE IS INVENTED. This sheet only shows how the file works.'),
}
F = 'Arial'
def f(**k): return Font(name=F, **{'size': 11, **k})
fill = lambda c: PatternFill('solid', fgColor=c)
YEL, GRN, SOFT = fill('FFF9DB'), fill('103E34'), fill('E3EEEF')
thin = Side(style='thin', color='C3CED4'); box = Border(left=thin, right=thin, top=thin, bottom=thin)
mid = Alignment(horizontal='center', vertical='center', wrap_text=True); wrap = Alignment(wrap_text=True, vertical='top')

def grid(ws, w, dom, top, n, last_col_note=None):
    """Header rows at top and top+1, then n rows. Columns: code, 5+evidence+total+%, 5+evidence+total+%, change, status."""
    heads = [w['code']] + dom + [w['ev'], w['tot'], w['pct']] + dom + [w['ev'], w['tot'], w['pct']] + [w['chg'], w['st']]
    for a, b, t in ((2, 9, w['pre']), (10, 17, w['post'])):
        ws.merge_cells(start_row=top, start_column=a, end_row=top, end_column=b); ws.cell(top, a, t)
        for c in range(a, b + 1): ws.cell(top, c).fill = GRN; ws.cell(top, c).font = f(bold=True, color='FFFFFF'); ws.cell(top, c).alignment = mid
    for c, h in enumerate(heads, 1):
        x = ws.cell(top + 1, c, h); x.font = f(bold=True, size=10); x.fill = SOFT; x.alignment = mid; x.border = box
    ws.row_dimensions[top + 1].height = 34
    for r in range(top + 2, top + 2 + n):
        for c in range(1, 20):
            x = ws.cell(r, c); x.border = box; x.font = f(); x.alignment = mid
            if c in (1, 2, 3, 4, 5, 6, 7, 10, 11, 12, 13, 14, 15): x.fill = YEL
        for s, e in (('B', 'G'), ('J', 'O')):
            a, b = s, chr(ord(s) + 4); t, p = chr(ord(e) + 1), chr(ord(e) + 2)
            ws[f'{t}{r}'] = f'=IF(AND(COUNT({a}{r}:{b}{r})=5,{e}{r}="{w["yes"]}"),SUM({a}{r}:{b}{r}),"")'
            ws[f'{p}{r}'] = f'=IF({t}{r}="","",{t}{r}/20)'; ws[f'{p}{r}'].number_format = '0%'
        ws[f'R{r}'] = f'=IF(OR(I{r}="",Q{r}=""),"",ROUND((Q{r}-I{r})*100,1))'; ws[f'R{r}'].number_format = '+0;-0;0'
        ws[f'S{r}'] = f'=IF(A{r}="",IF(COUNTA(B{r}:G{r},J{r}:O{r})>0,"{w["nocode"]}",""),IF(R{r}="","{w["open"]}","{w["done"]}"))'
    for c, wd in {**{i: 12.5 for i in range(2, 20)}, 1: 13, 19: 16}.items(): ws.column_dimensions[L(c)].width = wd
    a, b = top + 2, top + 1 + n
    sc = DataValidation(type='whole', operator='between', formula1='0', formula2='4', allow_blank=True, showErrorMessage=True, errorTitle='0 - 4', error='0, 1, 2, 3, 4'); ev = DataValidation(type='list', formula1=f'"{w["yes"]},{w["no"]}"', allow_blank=True, showErrorMessage=True)
    ln = DataValidation(type='textLength', operator='lessThanOrEqual', formula1='6', allow_blank=True, showErrorMessage=True, errorTitle=w['code'], error=w['steps'][1])
    for v, rs in ((sc, (f'B{a}:F{b}', f'J{a}:N{b}')), (ev, (f'G{a}:G{b}', f'O{a}:O{b}')), (ln, (f'A{a}:A{b}',))):
        ws.add_data_validation(v)
        for x in rs: v.add(x)
    ws.conditional_formatting.add(f'S{a}:S{b}', FormulaRule(formula=[f'OR(S{a}="{w["open"]}",S{a}="{w["nocode"]}")'], font=Font(name=F, color='7F5A16', bold=True), fill=fill('FBF3E2')))
    return a, b

def summary(ws, w, dom, src, a, b, r0, hide=False):
    """Class figures from the grid on sheet src. hide=True keeps back every figure below the smallest group size."""
    q = f"'{src}'!"; rng = lambda c: f'{q}${c}${a}:${c}${b}'
    m = f'COUNTIF({rng("S")},"{w["done"]}")'; need = MIN if hide else 1; miss = w['few'] if hide else w['none']
    g = lambda x: f'=IF({m}<{need},"{miss}",{x})'
    counted = f'(COUNTIF({rng("S")},"{w["done"]}")+COUNTIF({rng("S")},"{w["open"]}"))'
    rows = [(w['students'], '=' + counted, '0'), (w['matched'], '=' + m, '0'),
            (w['comp'], f'=IF({counted}=0,"{w["none"]}",(COUNT({rng("H")})+COUNT({rng("P")}))/({counted}*2))' if not hide else g(f'(COUNT({rng("H")})+COUNT({rng("P")}))/({counted}*2)'), '0%'),
            (w['avg'], g(f'AVERAGEIF({rng("S")},"{w["done"]}",{rng("I")})'), '0.0%'), (w['avg2'], g(f'AVERAGEIF({rng("S")},"{w["done"]}",{rng("Q")})'), '0.0%'),
            (w['change'], g(f'AVERAGE({rng("R")})'), '+0.0;-0.0;0.0'), (w['up'], g(f'COUNTIF({rng("R")},">0")'), '0'), (w['same'], g(f'COUNTIF({rng("R")},"=0")'), '0'), (w['down'], g(f'COUNTIF({rng("R")},"<0")'), '0')]
    for i, (k, v, nf) in enumerate(rows):
        x = ws.cell(r0 + i, 1, k); y = ws.cell(r0 + i, 2, v); y.number_format = nf
        x.font = f(); y.font = f(bold=True); y.alignment = Alignment(horizontal='right'); x.border = y.border = Border(bottom=thin)
    d0 = r0 + len(rows) + 2
    ws.cell(d0 - 1, 1, w['dom']).font = f(bold=True, size=12, color='103E34')
    for c, h in enumerate(['', w['before'], w['after']], 1):
        x = ws.cell(d0, c, h or None); x.font = f(bold=True); x.fill = SOFT; x.alignment = mid
    for i, name in enumerate(dom):
        ws.cell(d0 + 1 + i, 1, name).font = f()
        for c, col in ((2, L(2 + i)), (3, L(10 + i))):
            x = ws.cell(d0 + 1 + i, c, g(f'AVERAGEIF({rng("S")},"{w["done"]}",{rng(col)})')); x.number_format = '0.0'; x.font = f(bold=True); x.alignment = Alignment(horizontal='right')
        for c in (1, 2, 3): ws.cell(d0 + 1 + i, c).border = Border(bottom=thin)
    e = d0 + 7
    ws.cell(e, 1, w['focus']).font = f(bold=True)
    x = ws.cell(e, 2, f'=IF(COUNT(C{d0+1}:C{d0+5})<5,"{miss}",INDEX(A{d0+1}:A{d0+5},MATCH(MIN(C{d0+1}:C{d0+5}),C{d0+1}:C{d0+5},0)))'); x.font = f(bold=True, color='066B76'); x.alignment = Alignment(horizontal='right')
    ch = BarChart(); ch.type = 'bar'; ch.style = 10; ch.roundedCorners = False
    ch.add_data(Reference(ws, min_col=2, max_col=3, min_row=d0, max_row=d0 + 5), titles_from_data=True); ch.set_categories(Reference(ws, min_col=1, min_row=d0 + 1, max_row=d0 + 5))
    ch.title = w['dom']; ch.title.overlay = False; ch.legend.position = 'b'; ch.legend.overlay = False
    ch.x_axis.delete = False; ch.y_axis.delete = False; ch.y_axis.scaling.min = 0; ch.y_axis.scaling.max = 4; ch.y_axis.majorUnit = 1; ch.y_axis.number_format = '0'; ch.x_axis.scaling.orientation = 'maxMin'; ch.gapWidth = 60
    for s, c in zip(ch.series, ('9FB3BD', '087F8C')): s.graphicalProperties.solidFill = c; s.graphicalProperties.line.solidFill = c
    ch.width, ch.height = 16, 9.5
    ws.add_chart(ch, f'E{r0}')
    for c, wd in ((1, 40), (2, 18), (3, 14)): ws.column_dimensions[L(c)].width = max(wd, ws.column_dimensions[L(c)].width if c == 1 and ws.title == w['sheets'][4] else wd)
    return e

def head(ws, w, t):
    ws['A1'] = 'GreenSTEM · MEASURE'; ws['A1'].font = f(bold=True, color='066B76'); ws['A2'] = t; ws['A2'].font = f(bold=True, size=18, color='103E34'); ws.sheet_view.showGridLines = False
    ws.page_setup.paperSize = 9; ws.page_setup.fitToWidth = 1; ws.page_setup.fitToHeight = 0; ws.sheet_properties.pageSetUpPr.fitToPage = True

for lang, w in W.items():
    dom = D['domains'][lang]; wb = Workbook(); S = w['sheets']
    ws = wb.active; ws.title = S[0]; head(ws, w, w['title']); ws.column_dimensions['A'].width = 5; ws.column_dimensions['B'].width = 105
    r = 4
    for title, items, num in ((w['how'], w['steps'], True), (w['rules'], w['rule'], False)):
        ws.cell(r, 1, title).font = f(bold=True, size=13, color='103E34'); r += 1
        for i, x in enumerate(items, 1):
            ws.cell(r, 1, i if num else '•').font = f(bold=True); ws.cell(r, 1).alignment = Alignment(horizontal='center', vertical='top'); c = ws.cell(r, 2, x); c.font = f(); c.alignment = wrap; ws.row_dimensions[r].height = 31 if len(x) > 105 else 17; r += 1
        r += 1
    c = ws.cell(r, 2, w['legend']); c.font = f(bold=True); c.fill = YEL; r += 1
    c = ws.cell(r, 2, f"{w['ex']}: M01 | 2 | 2 | 1 | 2 | 2 | {w['yes']} | 3 | 3 | 2 | 3 | 2 | {w['yes']}"); c.font = f()

    ws = wb.create_sheet(S[1]); head(ws, w, w['title']); ws['A3'] = w['legend']; ws['A3'].font = f(italic=True)
    a, b = grid(ws, w, dom, FIRST - 2, ROWS); ws.freeze_panes = f'B{a}'; ws.page_setup.orientation = 'landscape'; ws.print_title_rows = f'{FIRST-2}:{FIRST-1}'
    ws = wb.create_sheet(S[2]); head(ws, w, S[2]); summary(ws, w, dom, S[1], a, b, 4)
    ws = wb.create_sheet(S[3]); head(ws, w, w['rep']); ws['A3'] = w['repnote']; ws['A3'].font = f(italic=True)
    for i, k in enumerate((w['cls'], w['les'], w['dt'])):
        ws.cell(4 + i, 1, k).font = f(); ws.cell(4 + i, 2).fill = YEL; ws.cell(4 + i, 2).border = box; ws.cell(4 + i, 2).font = f()
    e = summary(ws, w, dom, S[1], a, b, 8, hide=True)
    for i, x in enumerate((w['rule'][1], w['rule'][3], w['rule'][4])): ws.cell(e + 2 + i, 1, x).font = f(size=10, italic=True)
    ws = wb.create_sheet(S[4]); head(ws, w, S[4]); ws['A3'] = w['exnote']; ws['A3'].font = f(bold=True, color='7F5A16')
    n = len(D['records']); a2, b2 = grid(ws, w, dom, 4, n)
    for i, rec in enumerate(D['records']):
        ws.cell(a2 + i, 1, rec['id'])
        for c0, o in ((2, 'pre'), (10, 'post')):
            for j, v in enumerate(rec[o]['scores']): ws.cell(a2 + i, c0 + j).value = v
            if any(v is not None for v in rec[o]['scores']): ws.cell(a2 + i, c0 + 5).value = w['yes'] if rec[o]['evidence'] else w['no']
    summary(ws, w, dom, S[4], a2, b2, b2 + 3); ws.column_dimensions['A'].width = 40; ws.column_dimensions['B'].width = 14; ws.column_dimensions['C'].width = 14; ws.page_setup.orientation = 'landscape'
    wb.active = 0; wb.properties.title = w['title']; wb.properties.creator = 'GreenSTEM'
    wb.save(os.path.join(OUT, D['names'][lang]))
