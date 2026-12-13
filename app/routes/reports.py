import csv
from datetime import datetime, timedelta, timezone
import io
from flask import Blueprint, request, send_file, jsonify
import openpyxl
from fpdf import FPDF
from app import db
from app.models import Ticket, User, AgentDetail, Department, Category, Priority, CustomerFeedback
from app.utils.auth_helpers import admin_required

reports_bp = Blueprint('reports', __name__)

class PDFReport(FPDF):
    def __init__(self, title_text):
        super().__init__()
        self.title_text = title_text
        
    def header(self):
        # Draw header banner
        self.set_fill_color(79, 70, 229) # Indigo
        self.rect(0, 0, 210, 40, 'F')
        
        self.set_text_color(255, 255, 255)
        self.set_font('Helvetica', 'B', 18)
        self.cell(0, 10, 'SUPPORT SYSTEM REPORT', 0, 1, 'C')
        self.set_font('Helvetica', '', 12)
        self.cell(0, 10, self.title_text, 0, 1, 'C')
        self.ln(15)
        
    def footer(self):
        self.set_y(-15)
        self.set_font('Helvetica', 'I', 8)
        self.set_text_color(128, 128, 128)
        self.cell(0, 10, f'Page {self.page_no()} | Generated at {datetime.now().strftime("%Y-%m-%d %H:%M")}', 0, 0, 'C')


def list_to_excel_bytes(data_list, sheet_name="Report Data"):
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = sheet_name
    
    if not data_list:
        output = io.BytesIO()
        wb.save(output)
        output.seek(0)
        return output
        
    headers = list(data_list[0].keys())
    ws.append(headers)
    
    for row in data_list:
        ws.append([row[h] for h in headers])
        
    output = io.BytesIO()
    wb.save(output)
    output.seek(0)
    return output


@reports_bp.route('/reports', methods=['GET'])
@admin_required
def generate_report(current_user):
    report_type = request.args.get('type', 'daily') # daily, weekly, monthly, agent, department
    report_format = request.args.get('format', 'csv') # csv, excel, pdf
    
    # Fetch data based on type
    now = datetime.now(timezone.utc)
    tickets = []
    title = ""
    
    if report_type == 'daily':
        start_date = now.replace(hour=0, minute=0, second=0, microsecond=0)
        tickets = Ticket.query.filter(Ticket.created_at >= start_date).all()
        title = f"Daily Summary - {start_date.strftime('%Y-%m-%d')}"
    elif report_type == 'weekly':
        start_date = now - timedelta(days=7)
        tickets = Ticket.query.filter(Ticket.created_at >= start_date).all()
        title = f"Weekly Summary - Last 7 Days"
    elif report_type == 'monthly':
        start_date = now - timedelta(days=30)
        tickets = Ticket.query.filter(Ticket.created_at >= start_date).all()
        title = f"Monthly Summary - Last 30 Days"
    elif report_type in ['agent', 'department']:
        tickets = Ticket.query.all()
        title = f"{report_type.capitalize()} Distribution Report"
    else:
        return jsonify({'message': 'Invalid report type.'}), 400
        
    # Standard Ticket Data List
    report_data = []
    
    if report_type in ['daily', 'weekly', 'monthly']:
        for t in tickets:
            report_data.append({
                'Ticket Number': t.ticket_number,
                'Subject': t.subject,
                'Customer': t.customer.username if t.customer else 'Deleted',
                'Category': t.category.name if t.category else 'N/A',
                'Priority': t.priority.name if t.priority else 'N/A',
                'Status': t.status,
                'Assigned Agent': t.assigned_agent.username if t.assigned_agent else 'Unassigned',
                'Department': t.department.name if t.department else 'Unassigned',
                'Created Date': t.created_at.strftime("%Y-%m-%d %H:%M")
            })
            
    elif report_type == 'agent':
        agents = User.query.filter_by(role='agent').all()
        for a in agents:
            tot = Ticket.query.filter_by(assigned_agent_id=a.id).count()
            open_cnt = Ticket.query.filter_by(assigned_agent_id=a.id, status='Open').count()
            ip = Ticket.query.filter_by(assigned_agent_id=a.id, status='In Progress').count()
            res = Ticket.query.filter_by(assigned_agent_id=a.id, status='Resolved').count()
            cls = Ticket.query.filter_by(assigned_agent_id=a.id, status='Closed').count()
            rating = a.agent_detail.rating if a.agent_detail else 5.0
            report_data.append({
                'Agent Username': a.username,
                'Email': a.email,
                'Total Assigned': tot,
                'Open': open_cnt,
                'In Progress': ip,
                'Resolved': res,
                'Closed': cls,
                'Average Rating': rating
            })
            
    elif report_type == 'department':
        depts = Department.query.all()
        for d in depts:
            tot = Ticket.query.filter_by(department_id=d.id).count()
            res = Ticket.query.filter_by(department_id=d.id).filter(Ticket.status.in_(['Resolved', 'Closed'])).count()
            report_data.append({
                'Department Name': d.name,
                'Total Tickets': tot,
                'Resolved/Closed Tickets': res,
                'Resolution Rate (%)': round((res / tot * 100), 2) if tot > 0 else 0.0
            })
            
    # Default format structure if empty
    if not report_data:
        if report_type in ['daily', 'weekly', 'monthly']:
            report_data = [{
                'Ticket Number': 'No data',
                'Subject': '', 'Customer': '', 'Category': '',
                'Priority': '', 'Status': '', 'Assigned Agent': '',
                'Department': '', 'Created Date': ''
            }]
        elif report_type == 'agent':
            report_data = [{
                'Agent Username': 'No data',
                'Email': '', 'Total Assigned': 0, 'Open': 0,
                'In Progress': 0, 'Resolved': 0, 'Closed': 0, 'Average Rating': 0.0
            }]
        elif report_type == 'department':
            report_data = [{
                'Department Name': 'No data',
                'Total Tickets': 0, 'Resolved/Closed Tickets': 0, 'Resolution Rate (%)': 0.0
            }]
            
    # Generate CSV Output
    if report_format == 'csv':
        output = io.StringIO()
        headers = list(report_data[0].keys())
        writer = csv.DictWriter(output, fieldnames=headers)
        writer.writeheader()
        writer.writerows(report_data)
        
        return send_file(
            io.BytesIO(output.getvalue().encode('utf-8')),
            mimetype='text/csv',
            as_attachment=True,
            download_name=f"report_{report_type}_{datetime.now().strftime('%Y%m%d%H%M%S')}.csv"
        )
        
    # Generate Excel Output using openpyxl directly
    elif report_format == 'excel':
        output = list_to_excel_bytes(report_data)
        return send_file(
            output,
            mimetype='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            as_attachment=True,
            download_name=f"report_{report_type}_{datetime.now().strftime('%Y%m%d%H%M%S')}.xlsx"
        )
        
    # Generate PDF Output
    elif report_format == 'pdf':
        pdf = PDFReport(title)
        pdf.add_page()
        pdf.set_font("Helvetica", "", 10)
        
        headers = list(report_data[0].keys())
        num_cols = len(headers)
        page_width = 190
        col_width = page_width / num_cols
        
        # Headers
        pdf.set_fill_color(229, 231, 235)
        pdf.set_font("Helvetica", "B", 7)
        for h in headers:
            pdf.cell(col_width, 10, str(h), border=1, align='C', fill=True)
        pdf.ln()
        
        # Rows
        pdf.set_font("Helvetica", "", 7)
        pdf.set_fill_color(255, 255, 255)
        alternate = False
        
        for row in report_data:
            if alternate:
                pdf.set_fill_color(249, 250, 251)
            else:
                pdf.set_fill_color(255, 255, 255)
                
            for h in headers:
                val = str(row[h])
                if len(val) > 22:
                    val = val[:19] + "..."
                pdf.cell(col_width, 8, val, border=1, align='C', fill=True)
            pdf.ln()
            alternate = not alternate
            
        pdf_bytes = pdf.output()
        return send_file(
            io.BytesIO(pdf_bytes),
            mimetype='application/pdf',
            as_attachment=True,
            download_name=f"report_{report_type}_{datetime.now().strftime('%Y%m%d%H%M%S')}.pdf"
        )
        
    return jsonify({'message': 'Invalid format.'}), 400
