#!/usr/bin/env python3
"""Dựng mau/phieu-bo-tri.xlsx (mẫu trắng của phiếu bố trí gửi địa điểm) theo danh sách DONG, TIN trong phieu.js.
Chạy ở gốc kho: python3 tools/xlsx/mau_phieu.py   (cần openpyxl, node; ảnh sơ đồ mẫu: mau/so-do-mau.png)"""
import json, os, subprocess, sys
from openpyxl import Workbook
from openpyxl.drawing.image import Image
from openpyxl.formatting.rule import FormulaRule
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.worksheet.datavalidation import DataValidation

GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
D = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', f'import {{DONG,TIN,CHONT}} from "file://{GOC}/phieu.js"; console.log(JSON.stringify({{DONG,TIN,CHONT}}))']))
NAVY, INK, MUTED, STEEL, PALE, LINE, PANEL, CREAM = '2C4A5E', '232C36', '4F5B68', '5A84A6', 'D6E2E9', 'E0E3E6', 'F3F5F8', 'FFF8EC'
F = lambda size=11, bold=False, color=INK, **k: Font(name='Aptos', size=size, bold=bold, color=color, **k)
fill = lambda c: PatternFill('solid', fgColor=c)
o_vien = Border(left=Side('thin', color='DCCB97'), right=Side('thin', color='DCCB97'), top=Side('thin', color='DCCB97'), bottom=Side('thin', color='DCCB97'))
ke = Border(bottom=Side('hair', color='C9D3DA'))
GIUA, TRAI = Alignment(horizontal='center', vertical='center', wrap_text=True), Alignment(horizontal='left', vertical='center', wrap_text=True)
COT = {'c': 'C', 'n': 'D', 'w': 'E', 'd': 'F', 'h': 'G', 'v': 'H', 'g': 'I'}

wb = Workbook(); ws = wb.active; ws.title = 'Bố trí'; ws.sheet_properties.tabColor = STEEL; ws.sheet_view.showGridLines = False
for c, w in dict(A=2, B=39, C=11, D=11, E=11, F=11, G=11, H=18, I=42).items(): ws.column_dimensions[c].width = w
ws['B1'] = 'PHIẾU BỐ TRÍ SỰ KIỆN'; ws['B1'].font = F(16, True, NAVY); ws['B1'].alignment = Alignment(vertical='center'); ws.row_dimensions[1].height = 34
ws.merge_cells('B2:I2'); ws['B2'] = ('Địa điểm vui lòng kiểm tra và điền các ô nền kem, sửa ô nào khác thực tế, chọn “Không” ở hạng mục không có. '
                                    'Kích thước tính bằng mét. Sau đó gửi lại file này cho MANI Medical Hanoi.'); ws['B2'].font = F(11, color=STEEL); ws['B2'].alignment = TRAI; ws.row_dimensions[2].height = 33
logo = Image(os.path.join(GOC, 'img', 'mani_logo_box.png')); ti = logo.width / logo.height; logo.height = 30; logo.width = 30 * ti
from openpyxl.drawing.spreadsheet_drawing import OneCellAnchor, AnchorMarker
from openpyxl.drawing.xdr import XDRPositiveSize2D
from openpyxl.utils.units import pixels_to_EMU as emu
logo.anchor = OneCellAnchor(_from=AnchorMarker(col=8, colOff=emu(300 - int(logo.width)), row=0, rowOff=emu(7)), ext=XDRPositiveSize2D(emu(int(logo.width)), emu(30))); ws.add_image(logo)

def bang(r, chu):
    for c in 'BCDEFGHI':
        x = ws[f'{c}{r}']; x.value = chu.get(c, None); x.font = F(11 if c == 'B' else 10, True, NAVY); x.fill = fill(PALE); x.border = Border(bottom=Side('medium', color=STEEL)); x.alignment = TRAI if c in 'BI' else GIUA
    ws.row_dimensions[r].height = 30
def dien(x, giua=True): x.fill = fill(CREAM); x.border = o_vien; x.font = F(); x.alignment = GIUA if giua else TRAI

r = 3; bang(r, {'B': 'THÔNG TIN CHUNG'}); r += 1
for k, ten, *g in D['TIN']:
    ws[f'B{r}'] = ten; ws[f'B{r}'].font = F(11, True, NAVY); ws[f'B{r}'].border = ke; ws[f'B{r}'].alignment = TRAI; ws.merge_cells(f'C{r}:I{r}')
    for c in 'CDEFGHI':
        x = ws[f'{c}{r}']
        if g: x.border = ke; x.font = F(); x.alignment = TRAI
        else: dien(x, False)
    ws.row_dimensions[r].height = 21; r += 1

dvC = DataValidation('list', formula1='"Có,Không"', allow_blank=True, showErrorMessage=True, errorTitle='Có / Không', error='Chọn Có hoặc Không.'); DVV = {k: DataValidation('list', formula1='"' + ','.join(v) + '"', allow_blank=True, showErrorMessage=True, errorTitle='Vị trí', error='Chọn một mục trong danh sách.') for k, v in D['CHONT'].items()}
so = lambda t, n, toi: DataValidation('whole' if toi > 500 else 'decimal', operator='between', formula1='0', formula2=str(toi), allow_blank=True, showErrorMessage=True, errorStyle='warning', errorTitle=t, error=n)
dvN = so('Số lượng', 'Nhập số nguyên, ví dụ 60.', 5000); dvM = so('Kích thước', 'Nhập số mét, ví dụ 4,5.', 80); NHAC = []
for v in (dvC, *DVV.values(), dvN, dvM): ws.add_data_validation(v)
dau = 0
for q in D['DONG']:
    if isinstance(q, dict):
        r += 1; ws.row_dimensions[r - 1].height = 9; info = q.get('i'); chu = {'B': q['ten'], 'C': 'CÓ / KHÔNG', 'I': 'GHI CHÚ'}
        if q.get('n'): chu['D'] = q['n']
        if not info and q.get('n') != 'SỐ CHỖ': chu.update(E='RỘNG (m)', F=q.get('d', 'SÂU (m)'), G=q.get('h', 'CAO (m)'))
        if q.get('v'): chu['H'] = q['v']
        bang(r, chu); r += 1; continue
    k, ten, cot, *nhac = q; dau = dau or r
    ws[f'B{r}'] = ten; ws[f'B{r}'].font = F(11, True, NAVY); ws[f'B{r}'].alignment = TRAI; ws[f'B{r}'].border = ke; ws.row_dimensions[r].height = 21
    for f, c in COT.items():
        x = ws[f'{c}{r}']
        if f == 'g': dien(x, False)
        elif f in cot:
            dien(x); x.number_format = '0' if f == 'n' else '0.0#' if f in 'wdh' else 'General'; {'c': dvC, 'v': DVV['sanh' if k == 'sanh' else 'cua' if k.startswith('cua') else 'v'], 'n': dvN}.get(f, dvM).add(x.coordinate)
        else: x.border = ke
    if nhac:
        o = f'{COT["w"] if "w" in cot else "I"}{r}'; o = f'I{r}' if 'Ghi chú' in nhac[0] else o; NHAC.append((o, ten, nhac[0]))
    r += 1
cuoi = r - 1
from openpyxl.comments import Comment
for o, ten, n in NHAC: c = Comment(n, 'MANI Medical Hanoi'); c.width, c.height = 260, 74; ws[o].comment = c
ws.conditional_formatting.add(f'B{dau}:I{cuoi}', FormulaRule(formula=[f'$C{dau}="Không"'], font=Font(color='9AA5AE'), stopIfTrue=False))
ws.print_area = f'A1:I{cuoi}'; ws.page_setup.orientation = 'portrait'; ws.page_setup.paperSize = 9; ws.page_setup.fitToWidth = 1; ws.page_setup.fitToHeight = 1; ws.sheet_properties.pageSetUpPr.fitToPage = True
ws.page_margins.left = ws.page_margins.right = .4; ws.page_margins.top = .4; ws.page_margins.bottom = .55; ws.page_margins.footer = .25; ws.oddFooter.left.text = 'MANI Medical Hanoi · Phiếu bố trí sự kiện'; ws.oddFooter.right.text = 'Trang &P / &N'

s2 = wb.create_sheet('Sơ đồ'); s2.sheet_view.showGridLines = False; s2.column_dimensions['A'].width = 2
for c in 'BCDEFGHIJK': s2.column_dimensions[c].width = 13
s2['B1'] = 'SƠ ĐỒ BỐ TRÍ'; s2['B1'].font = F(16, True, NAVY); s2['B1'].alignment = Alignment(vertical='center'); s2.row_dimensions[1].height = 34
s2.merge_cells('B2:K2'); s2['B2'] = 'Sơ đồ mẫu để tham khảo, chưa theo kích thước thực tế của địa điểm.'; s2['B2'].font = F(11, color=STEEL)
sd = Image(os.path.join(GOC, 'mau', 'so-do-mau.png')); W = 940; H = round(W * sd.height / sd.width); sd.anchor = OneCellAnchor(_from=AnchorMarker(col=1, row=3), ext=XDRPositiveSize2D(emu(W), emu(H))); s2.add_image(sd)
q = 42
for c in 'BCDEFGHIJK': x = s2[f'{c}{q}']; x.fill = fill(PALE); x.border = Border(bottom=Side('medium', color=STEEL)); x.font = F(11, True, NAVY)
s2[f'B{q}'] = 'MẶT BẰNG THỰC TẾ CỦA ĐỊA ĐIỂM'; s2.row_dimensions[q].height = 24
s2.merge_cells(f'B{q+1}:K{q+24}'); s2[f'B{q+1}'] = 'Nếu có bản vẽ hoặc ảnh mặt bằng, vui lòng dán vào đây.'
for rr in range(q + 1, q + 25):
    for c in 'BCDEFGHIJK': dien(s2[f'{c}{rr}'])
s2[f'B{q+1}'].font = F(11, color=MUTED); s2.page_setup.orientation = 'portrait'; s2.page_setup.paperSize = 9; s2.page_setup.fitToWidth = 1; s2.page_setup.fitToHeight = 1; s2.sheet_properties.pageSetUpPr.fitToPage = True; s2.print_area = f'A1:K{q+24}'
wb.properties.creator = 'MANI Medical Hanoi'; wb.properties.title = 'Phiếu bố trí sự kiện'
ra = os.path.join(GOC, 'mau', 'phieu-bo-tri.xlsx'); wb.save(ra); print(ra, os.path.getsize(ra), 'byte ·', cuoi, 'dòng')
