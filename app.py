from flask import Flask, request, jsonify, render_template, session, redirect, url_for
import json, os, hashlib
from datetime import datetime, date

app = Flask(__name__)
app.secret_key = 'unibook_secret_2025'

DATA_DIR = os.path.join(os.path.dirname(__file__), 'data')
USERS_F    = os.path.join(DATA_DIR, 'users.json')
BOOKINGS_F = os.path.join(DATA_DIR, 'bookings.json')

RESOURCES = [
    {"id":1,"name":"Seminar Hall A",  "type":"Hall",       "capacity":200,"building":"Block A","description":"Large seminar hall with HD projector, surround audio & AC"},
    {"id":2,"name":"Seminar Hall B",  "type":"Hall",       "capacity":150,"building":"Block B","description":"Medium hall ideal for workshops and guest lectures"},
    {"id":3,"name":"Computer Lab 1",  "type":"Lab",        "capacity":40, "building":"Block C","description":"40 workstations, high-speed internet, latest software"},
    {"id":4,"name":"Computer Lab 2",  "type":"Lab",        "capacity":30, "building":"Block C","description":"Specialized CAD/simulation software lab"},
    {"id":5,"name":"Conference Room", "type":"Conference", "capacity":20, "building":"Admin Block","description":"Executive conference room with video conferencing setup"},
    {"id":6,"name":"Research Lab",    "type":"Lab",        "capacity":15, "building":"Block D","description":"Advanced research equipment and specialized workstations"},
    {"id":7,"name":"Auditorium",      "type":"Hall",       "capacity":500,"building":"Main Block","description":"Main auditorium for large events and convocations"},
    {"id":8,"name":"Drawing Hall",    "type":"Lab",        "capacity":60, "building":"Block E","description":"Engineering drawing hall with large drafting tables"},
]

def hash_pw(pw): return hashlib.sha256(pw.encode()).hexdigest()

def load_json(path, default):
    if not os.path.exists(path):
        save_json(path, default); return default
    with open(path) as f: return json.load(f)

def save_json(path, data):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path,'w') as f: json.dump(data, f, indent=2)

def users():    return load_json(USERS_F, [])
def bookings(): return load_json(BOOKINGS_F, [])
def save_users(d):    save_json(USERS_F, d)
def save_bookings(d): save_json(BOOKINGS_F, d)

def current_user():
    uid = session.get('user_id')
    if not uid: return None
    return next((u for u in users() if u['id'] == uid), None)

def normalize_booking_statuses():
    bb = bookings()
    changed = False
    for b in bb:
        if b.get('status') == 'Auto-Rejected':
            b['status'] = 'Rejected'
            b['auto_rejected'] = True
            b.setdefault('auto_reject_reason', 'Time slot conflict with an existing booking')
            changed = True
    if changed:
        save_bookings(bb)

normalize_booking_statuses()

# ── PAGES ──────────────────────────────────────────────
@app.route('/')
def index():
    if current_user(): return redirect(url_for('dashboard'))
    return render_template('login.html')

@app.route('/signup')
def signup_page():
    if current_user(): return redirect(url_for('dashboard'))
    return render_template('signup.html')

@app.route('/dashboard')
def dashboard():
    u = current_user()
    if not u: return redirect(url_for('index'))
    return render_template('dashboard.html', user=u)

@app.route('/resources')
def resources_page():
    u = current_user()
    if not u: return redirect(url_for('index'))
    return render_template('resources.html', user=u, resources=RESOURCES)

@app.route('/book')
def book_page():
    u = current_user()
    if not u: return redirect(url_for('index'))
    if u['role'] != 'user': return redirect(url_for('dashboard'))
    return render_template('book.html', user=u, resources=RESOURCES)

@app.route('/my-bookings')
def my_bookings():
    u = current_user()
    if not u: return redirect(url_for('index'))
    if u['role'] != 'user': return redirect(url_for('dashboard'))
    return render_template('my_bookings.html', user=u)

@app.route('/approvals')
def approvals():
    u = current_user()
    if not u: return redirect(url_for('index'))
    if u['role'] != 'admin': return redirect(url_for('dashboard'))
    return render_template('approvals.html', user=u)

@app.route('/reports')
def reports():
    u = current_user()
    if not u: return redirect(url_for('index'))
    if u['role'] != 'admin': return redirect(url_for('dashboard'))
    return render_template('reports.html', user=u)

@app.route('/logout')
def logout():
    session.clear(); return redirect(url_for('index'))

# ── API ─────────────────────────────────────────────────
@app.post('/api/signup')
def api_signup():
    d = request.json
    name  = d.get('name','').strip()
    uname = d.get('username','').strip()
    pw    = d.get('password','')
    role  = d.get('role','user')
    if not all([name,uname,pw]): return jsonify(ok=False,msg='All fields required'), 400
    if len(pw) < 6: return jsonify(ok=False,msg='Password must be at least 6 characters'), 400
    ul = users()
    if any(u['username']==uname for u in ul): return jsonify(ok=False,msg='Username already taken'), 409
    ul.append({'id': len(ul)+1,'name':name,'username':uname,'password':hash_pw(pw),'role':role,'created':datetime.now().isoformat()})
    save_users(ul)
    return jsonify(ok=True)

@app.post('/api/login')
def api_login():
    d = request.json
    ul = users()
    u = next((u for u in ul if u['username']==d.get('username') and u['password']==hash_pw(d.get('password',''))), None)
    if not u: return jsonify(ok=False,msg='Invalid username or password'), 401
    session['user_id'] = u['id']
    return jsonify(ok=True, role=u['role'], name=u['name'])

@app.get('/api/resources')
def api_resources():
    return jsonify(RESOURCES)

@app.get('/api/resources/availability')
def api_availability():
    name = request.args.get('resource')
    dt   = request.args.get('date')
    bb = [b for b in bookings() if b['resource']==name and b['date']==dt and b['status']!='Rejected']
    return jsonify(booked=[{'ts':b['time_start'],'te':b['time_end']} for b in bb])

@app.get('/api/bookings')
def api_bookings():
    u = current_user()
    if not u: return jsonify([])
    bb = bookings()
    if u['role']=='admin': return jsonify(bb)
    return jsonify([b for b in bb if b['user_id']==u['id']])

@app.post('/api/bookings')
def api_create_booking():
    u = current_user()
    if not u: return jsonify(ok=False,msg='Not logged in'), 401
    d = request.json
    res, dt, ts, te, purpose = d.get('resource'), d.get('date'), d.get('time_start'), d.get('time_end'), d.get('purpose','').strip()
    if not all([res,dt,ts,te,purpose]): return jsonify(ok=False,msg='All fields required'), 400
    if ts >= te: return jsonify(ok=False,msg='End time must be after start time'), 400
    bb = bookings()
    conflict = any(b['resource']==res and b['date']==dt and b['status'] in ('Approved','Pending') and not (te<=b['time_start'] or ts>=b['time_end']) for b in bb)
    status = 'Rejected' if conflict else 'Pending'
    new = {'id': len(bb)+1,'resource':res,'department':u['name'],'user_id':u['id'],'date':dt,'time_start':ts,'time_end':te,'purpose':purpose,'status':status,'submitted':datetime.now().isoformat()}
    if conflict:
        new['auto_rejected'] = True
        new['auto_reject_reason'] = 'Time slot conflict with an existing booking'
    bb.append(new); save_bookings(bb)
    if conflict:
        return jsonify(ok=True, booking=new, auto_rejected=True, msg='Booking auto-rejected: time slot already taken')
    return jsonify(ok=True, booking=new)

@app.get('/api/calendar')
def api_calendar():
    u = current_user()
    if not u: return jsonify([])
    bb = bookings() if u['role']=='admin' else [b for b in bookings() if b['user_id']==u['id']]
    events = []
    for b in bb:
        events.append({'id':b['id'],'title':b['resource'],'date':b['date'],'time_start':b['time_start'],'time_end':b['time_end'],'status':b['status'],'department':b.get('department',''),'purpose':b.get('purpose',''),'auto_rejected':b.get('auto_rejected', False)})
    return jsonify(events)

@app.put('/api/bookings/<int:bid>/status')
def api_update_status(bid):
    u = current_user()
    if not u or u['role']!='admin': return jsonify(ok=False,msg='Unauthorized'), 403
    bb = bookings()
    b = next((x for x in bb if x['id']==bid), None)
    if not b: return jsonify(ok=False,msg='Not found'), 404
    b['status'] = request.json.get('status')
    b['reviewed_by'] = u['name']
    b['reviewed_at'] = datetime.now().isoformat()
    save_bookings(bb)
    return jsonify(ok=True, booking=b)

@app.get('/api/stats')
def api_stats():
    u = current_user()
    if not u: return jsonify({})
    bb = bookings() if u['role']=='admin' else [b for b in bookings() if b['user_id']==u['id']]
    today = date.today().isoformat()
    upcoming = [b for b in bb if b['status']=='Approved' and b['date'] >= today]
    return jsonify(total=len(bb), pending=sum(1 for b in bb if b['status']=='Pending'),
                   approved=sum(1 for b in bb if b['status']=='Approved'),
                   rejected=sum(1 for b in bb if b['status']=='Rejected'),
                   upcoming=len(upcoming))

@app.get('/api/me')
def api_me():
    u = current_user()
    if not u: return jsonify(None)
    return jsonify({'id':u['id'],'name':u['name'],'role':u['role'],'username':u['username']})

if __name__ == '__main__':
    os.makedirs(DATA_DIR, exist_ok=True)
    app.run(debug=True, port=5000)
