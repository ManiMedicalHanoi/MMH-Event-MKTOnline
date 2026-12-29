/* Sự kiện MKT — CHẾ ĐỘ XEM TRƯỚC (index.html?demo=1): máy chủ giả lập trong trình duyệt, dữ liệu mẫu HƯ CẤU (không phải sự kiện / nhân sự thật).
   Cùng luật với backend MKT_EventHub.gs + MKT_EventHubPlus.gs: quyền theo Owner / quản lý / người phụ trách, việc cần bằng chứng phải nộp trước khi Xong,
   email giao việc / chờ duyệt / bình luận chỉ ghi vào danh sách "Email đã gửi" (không gửi thật).
   ?as=<tên> để xem như người khác (vd. ?demo=1&as=Đức Anh). window.EH_DEMO_DATA (nếu có) thay dữ liệu mẫu. */
(function(){
  var T0 = window.EH_TODAY ? new Date(window.EH_TODAY + "T00:00:00") : new Date(); T0 = new Date(T0.getFullYear(), T0.getMonth(), T0.getDate());
  var iso = function(d){ return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); };
  var add = function(n){ var d = new Date(T0); d.setDate(d.getDate() + n); return iso(d); };
  var now = function(){ var d = new Date(); return iso(d) + "T" + ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2) + ":00"; };
  var seq = 0, uid = function(p){ return p + (Date.now().toString(36) + (++seq)).toUpperCase(); };
  var IMG = "https://manimedicalhanoi.github.io/Training-Hub/media/brand/";
  var MGR = "Lan Anh", PEOPLE = ["Lan Anh", "Minh Khoa", "Đức Anh", "Hải Yến", "Quốc Bảo", "Thu Trang", "Văn Nam", "Ngọc Mai"];
  var MKT = ["Thu Trang", "Minh Khoa", "Đức Anh", "Hải Yến", "Ngọc Mai"], SALES = ["Quốc Bảo", "Văn Nam"];
  var TPL = [
    ["1. Kế hoạch & phê duyệt", "Owner", [["File kế hoạch tổng quan (Overview, nhân sự, checklist)", "Owner", "link", -30], ["Giám đốc duyệt kế hoạch + ngân sách", "Owner", "", -28]]],
    ["2. KOL & đối tác", "Owner", [["Hợp đồng KOL + lịch di chuyển", "Owner", "file", -30], ["Phân công công việc", "Owner", "", -30], ["Họp với NPP (agenda, nhân sự, bán hàng)", "Owner", "file", -3]]],
    ["3. Tuyển sinh", "Digital", [["Form đăng ký (khảo sát trước, đồng ý dữ liệu)", "Digital", "link", -30], ["Nhóm Zalo khách tham dự", "Digital", "link", -30], ["Sales / NPP gửi đủ thông tin khách đăng ký hộ", "Sales", "", -5], ["Rà soát danh sách khách trước sự kiện", "Digital", "file", -3]]],
    ["4. Truyền thông", "Digital", [["Bài đăng teaser", "Digital", "link", -14], ["Bài giới thiệu chương trình / KOL", "Digital", "link", -10], ["Bài đếm ngược", "Digital", "link", -3], ["Bài cảm ơn + ảnh recap", "Digital", "link", 1], ["Video recap highlight", "Digital", "link", 2]]],
    ["5. Thiết kế ấn phẩm", "Design", [["Key visual / poster sự kiện", "Design", "file", -21], ["Backdrop / vách gian hàng", "Design", "file", -10, "live"], ["Standee", "Design", "file", -10, "live"], ["Flyer / brochure / CTKM", "Design", "file", -10], ["Thẻ đeo, bảng tên, biểu mẫu check-in", "Design", "file", -7, "live"]]],
    ["6. Hậu cần & gian hàng", "Trade", [["Đặt địa điểm / gian hàng", "Trade", "file", -30], ["Chốt setup, tea break, kỹ thuật", "Trade", "", -14], ["Đồ MKT + đồ thực hành + quà tạm ứng NPP", "Trade", "", -10], ["Set up hoàn thiện (ảnh gian hàng)", "Trade", "image", -1]], "live"],
    ["7. Ngày D", "Owner", [["Check-in có chữ ký (webinar: báo cáo Zoom)", "Digital", "file", 0], ["Ảnh / video sự kiện", "Digital", "image", 0], ["Khảo sát QR trước bế mạc", "Digital", "link", 0], ["Bán hàng tại sự kiện", "Sales", "", 0, "live"]]],
    ["8. Sau sự kiện", "Owner", [["Đối chiếu dữ liệu khách ⇒ CUSTOMER LIST", "Digital", "link", 3], ["Kiểm kê quà tạm ứng NPP", "Trade", "", 3, "live"], ["Báo cáo sự kiện", "Owner", "file", 5], ["Email báo cáo toàn MMH", "Owner", "", 7]]],
    ["9. Follow-up", "Sales", [["Liên hệ lần đầu khách quan tâm", "Sales", "", 5], ["Kết quả chuyển đổi đơn hàng", "Sales", "", 20]]]
  ];
  var EVS = [
    { name: "Workshop Composite thẩm mỹ răng trước (mẫu)", s: 6, n: 0, type: "Workshop", city: "Hà Nội", venue: "Phòng hội thảo tầng 5 (mẫu)", products: "Composite, MANI Bond", target: 40, budget: 45e6, cover: "ws-comp-1.jpg", owner: "Lan Anh",
      purpose: "Giới thiệu bộ Composite MANI cho phục hình răng trước, tăng khách dùng thử", audience: "Bác sĩ phục hình, nha khoa thẩm mỹ", kpi: "40 khách tham dự · 15 khách mua thử" },
    { name: "Webinar nội nha với trâm JIZAI (mẫu)", s: 13, n: 0, type: "Webinar", city: "Online", venue: "Zoom Webinar", products: "JIZAI", target: 150, budget: 8e6, cover: "ws-jizai-3.jpg", owner: "Thu Trang",
      purpose: "Chia sẻ quy trình tạo hình ống tủy với JIZAI", audience: "Bác sĩ nội nha toàn quốc", kpi: "150 người đăng ký · 90 người xem trực tiếp" },
    { name: "Triển lãm Răng Hàm Mặt miền Bắc (mẫu)", s: 20, n: 2, type: "Triển lãm", city: "Hải Phòng", venue: "Trung tâm Hội nghị (mẫu) · gian B12", products: "JIZAI, Composite, Bleach'N Shine, #1559L", target: 300, budget: 180e6, cover: "carbide-app.jpg", owner: "Lan Anh",
      purpose: "Gian hàng 18m², bán hàng cùng NPP, thu thông tin khách", audience: "Bác sĩ RHM miền Bắc", kpi: "300 lượt ghé gian hàng · 120 khách để lại thông tin" },
    { name: "Hội thảo phẫu thuật nhãn khoa (mẫu)", s: 41, n: 1, type: "Hội thảo", city: "Đà Nẵng", venue: "Khách sạn (chờ chốt)", products: "Ophthalmic Knife, Manipler", target: 80, budget: 90e6, cover: "knife-hero.jpg", state: "Chờ chốt", owner: "Thu Trang", noDesign: true,
      purpose: "Giới thiệu dao nhãn khoa MANI cho bác sĩ phẫu thuật", audience: "Bác sĩ nhãn khoa miền Trung", kpi: "80 khách · 10 bệnh viện dùng thử" },
    { name: "JIZAI Journey — hands-on (mẫu)", s: 70, n: 1, type: "Workshop", city: "TP.HCM", venue: "Trung tâm đào tạo (mẫu)", products: "JIZAI", target: 30, budget: 60e6, cover: "ws-jizai-1.jpg", owner: "Minh Khoa",
      purpose: "Thực hành tạo hình ống tủy trên răng nhựa", audience: "Bác sĩ nội nha", kpi: "30 học viên · 20 bộ JIZAI bán ra" },
    { name: "Hội nghị Phục hình thẩm mỹ (mẫu)", s: -18, n: 1, type: "Hội thảo", city: "Hà Nội", venue: "Khách sạn (mẫu)", products: "Composite, Dia-Burs", target: 120, actual: 134, budget: 70e6, spent: 64.5e6, cover: "ws-restorative.jpg", owner: "Lan Anh",
      purpose: "Báo cáo khoa học + gian hàng", audience: "Bác sĩ phục hình", kpi: "120 khách · 30 đơn hàng" },
    { name: "Webinar Bleach'N Shine (mẫu)", s: -35, n: 0, type: "Webinar", city: "Online", venue: "Zoom Webinar", products: "Bleach'N Shine", target: 100, actual: 96, budget: 6e6, spent: 5.2e6, cover: "bleach-shine.png", owner: "Thu Trang",
      purpose: "Giới thiệu sản phẩm tẩy trắng", audience: "Bác sĩ nha khoa thẩm mỹ", kpi: "100 người xem" },
    { name: "Hội thảo ghim da Manipler cấp tốc (mẫu)", s: 9, n: 0, type: "Hội thảo", city: "Hà Nội", venue: "Bệnh viện (mẫu)", products: "Manipler", target: 50, budget: 25e6, cover: "manipler-4.png", owner: "Lan Anh", late: true,
      purpose: "Sự kiện chốt gấp theo lời mời của bệnh viện — minh hoạ lập kế hoạch muộn", audience: "Bác sĩ ngoại khoa", kpi: "50 khách" }
  ];
  var PICS = [[/key visual|poster/i, ["ws-comp-1.jpg", "ws-jizai-1.jpg", "ws-led-hn.jpg", "ws-restorative.jpg", "ws-led-vp.jpg", "knife-hero.jpg", "bleach-shine.png"]], [/backdrop|vách/i, ["ws-jizai-2.jpg"]], [/standee/i, ["standee.png"]],
    [/flyer|brochure|ctkm/i, ["line-01.png", "line-02.png", "diabur-ipr.png", "line-04.png"]], [/thẻ đeo|bảng tên/i, ["catalog-p3.png"]], [/set up|ảnh gian hàng/i, ["ws-jizai-kit.jpg"]], [/ảnh \/ video/i, ["ws-jizai-3.jpg", "ws-comp-2.jpg", "ws-comp-3.jpg"]],
    [/teaser|giới thiệu chương|đếm ngược|cảm ơn/i, ["line-03.png", "line-05.png", "line-06.png", "ws-comp-3.jpg", "comp-nano.png", "mani-bond.png"]], [/video recap/i, ["ws-jizai-3.jpg"]]];
  /* v5.1: ấn phẩm mẫu (hư cấu) đúng tên từng sự kiện, để chạm vào hạng mục trong mô phỏng 3D là thấy đúng ấn phẩm đó */
  var ART = [[/key visual|poster/i, "poster", "123678"], [/^backdrop/i, "backdrop", "1368"], [/^standee/i, "standee", "1368"], [/^flyer/i, "flyer", "123678"], [/^thẻ đeo/i, "thedeo", "1368"], [/^set up hoàn thiện/i, "setup", "168"]];
  var artFor = function(t, i){ for (var k = 0; k < ART.length; k++) if (ART[k][0].test(t) && ART[k][2].indexOf(String(i + 1)) >= 0) return "sample/" + ART[k][1] + "-" + (i + 1) + ".webp"; return ""; };
  var imgFor = function(t, i){ for (var k = 0; k < PICS.length; k++) if (PICS[k][0].test(t)) return PICS[k][1][i % PICS[k][1].length]; return ""; };
  var ddiff = function(a, b){ return Math.round((new Date(b + "T00:00:00") - new Date(a + "T00:00:00")) / 864e5); };
  var by = function(list, k, v){ return list.filter(function(x){ return x[k] === v; })[0]; };
  /* v2.4 — giống backend MKT_EventHubFlow.gs */
  var nrm = function(x){ return String(x || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/[^a-z0-9]+/g, " ").trim(); };
  var wk0 = function(d){ var x = new Date(d + "T00:00:00"); x.setDate(x.getDate() - (x.getDay() + 6) % 7); return iso(x); };
  function parseDue(s0, base){
    var b = new Date(base + "T00:00:00"), m = /(^|[^\d])(\d{1,2})[\/.\-](\d{1,2})(?:[\/.\-](\d{2,4}))?(?!\d)/.exec(s0);
    if (m){ var dd0 = +m[2], mo = +m[3] - 1, y = m[4] ? (+m[4] < 100 ? 2000 + +m[4] : +m[4]) : b.getFullYear(); if (dd0 >= 1 && dd0 <= 31 && mo >= 0 && mo < 12){ var x = new Date(y, mo, dd0); if (!m[4] && x < b) x = new Date(y + 1, mo, dd0); return iso(x); } }
    var t = " " + nrm(s0) + " ", next = / tuan sau | tuan toi /.test(t), dow = -1, W = { hai: 1, ba: 2, tu: 3, nam: 4, sau: 5, bay: 6 }, w1 = / (?:thu|t) ?([2-7]) /.exec(t), w2 = / thu (hai|ba|tu|nam|sau|bay) /.exec(t), r = new Date(b);
    if (w1) dow = +w1[1] - 1; else if (w2) dow = W[w2[1]]; else if (/ chu nhat /.test(t)) dow = 0;
    if (dow >= 0){ r.setDate(r.getDate() + ((dow - b.getDay() + 7) % 7 || 7)); if (next && wk0(iso(r)) === wk0(base)) r.setDate(r.getDate() + 7); return iso(r); }
    if (/ ngay mai /.test(t)){ r.setDate(r.getDate() + 1); return iso(r); }
    if (next){ r.setDate(r.getDate() + 7); return iso(r); }
    return "";
  }
  function workAdd(base, n){ var x = new Date(base + "T00:00:00"), k = 0; while (k < n){ x.setDate(x.getDate() + 1); if (x.getDay() && x.getDay() !== 6) k++; } return iso(x); }
  function noteTasks(D, ev, nt, who){
    var lines = String(nt.actions || "").split(/\n/).map(function(x){ return x.replace(/^[\s•\-*+·–\d.)]+/, "").trim(); }).filter(function(x){ return x.length > 1; });
    var mine = D.tasks.filter(function(t){ return t.noteId === nt.id; }), byK = {}; mine.forEach(function(t){ byK[nrm(t.title)] = t; });
    if (!lines.length && !mine.length) return [];
    var par = D.tasks.filter(function(t){ return t.eventId === ev.id && !t.parentId && nrm(t.title) === "viec sau hop"; })[0], out = [], seen = {};
    if (!par && lines.length){ var n0 = Math.max.apply(null, [0].concat(D.tasks.filter(function(t){ return t.eventId === ev.id && !t.parentId; }).map(function(t){ return parseInt(t.group) || 0; }))) + 1;
      par = { id: uid("T"), eventId: ev.id, parentId: "", group: n0 + ". Việc sau họp", title: "Việc sau họp", role: "Owner", pic: ev.Owner || "", due: "", status: "Chưa làm", proof: "", note: "", order: 900, sample: ev.sample }; D.tasks.push(par); out.push(par); }
    var NM = PEOPLE.slice().sort(function(a, b){ return b.length - a.length; });
    lines.forEach(function(line){
      var w = NM.filter(function(p){ return line.toLowerCase().indexOf("@" + p.toLowerCase()) >= 0; })[0] || "", ti = line;
      if (w){ var i = ti.toLowerCase().indexOf("@" + w.toLowerCase()); ti = (ti.slice(0, i) + ti.slice(i + w.length + 1)).replace(/^[\s:,\-–]+/, "").replace(/\s{2,}/g, " ").trim(); }
      ti = ti || line; ti = ti.charAt(0).toUpperCase() + ti.slice(1);
      var k = nrm(ti); if (!k || seen[k]) return; seen[k] = 1;
      var pd = parseDue(ti, nt.date), due = pd || workAdd(nt.date, 3); if (!pd && due < iso(T0)) due = iso(T0);
      var ex = byK[k]; if (ex){ if (w && w !== ex.pic && ex.status !== "Xong"){ ex.pic = w; out.push(ex); if (typeof mail === "function") mail(w, "assign", ev, ex, "Việc mới: " + ex.title); } if (ex.status === "Bỏ qua" && /Đã bỏ khỏi biên bản/.test(ex.note)){ ex.status = "Chưa làm"; ex.note = ""; out.push(ex); } return; }
      var t = { id: uid("T"), eventId: ev.id, parentId: par.id, group: par.group, title: ti, role: "Owner", pic: w || ev.Owner || "", due: due, dueManual: "x", status: "Chưa làm", proof: "", note: "Từ biên bản họp " + nt.date.slice(8) + "/" + nt.date.slice(5, 7) + " · " + nt.title, order: 901, noteId: nt.id, sample: ev.sample, createdBy: who };
      D.tasks.push(t); out.push(t); if (t.pic && typeof mail === "function") mail(t.pic, "assign", ev, t, "Việc mới: " + t.title);
    });
    mine.forEach(function(t){ if (seen[nrm(t.title)] || /Xong|Bỏ qua/.test(t.status)) return; t.status = "Bỏ qua"; t.note = "Đã bỏ khỏi biên bản họp"; out.push(t); });
    return out;
  }
  function compress(e, list){
    var today = iso(T0), late = list.filter(function(o){ return o.parentId && o.due && o.due < today && !/Xong|Bỏ qua/.test(o.status); }); if (!late.length) return 0;
    var left = Math.max(0, ddiff(today, e.start)), room = Math.max(0, Math.floor((left - 1) / 3)), min = late.map(function(o){ return o.due; }).sort()[0], span = Math.max(1, ddiff(min, today));
    late.forEach(function(o){ var old = o.due, n = room ? Math.round(ddiff(min, old) / span * room) : 0; o.due = add(n); o.dueManual = "nén"; o.note = "Lập kế hoạch muộn — hạn theo mẫu " + old.slice(8) + "/" + old.slice(5, 7) + " đã qua, dồn lại"; });
    return Math.max(1, left);
  }
  function tasksFor(e, rnd, sample){
    var out = [], order = 0, live = e.type !== "Webinar", past = (e.end || e.start) < iso(T0);
    TPL.forEach(function(g){
      if (g[3] === "live" && !live) return;
      var big = { id: uid("T"), eventId: e.id, parentId: "", group: g[0], title: g[0].replace(/^\d+\.\s*/, ""), role: g[1], pic: e[g[1]] || "", due: "", status: "Chưa làm", proof: "", note: "", order: ++order, sample: sample ? "x" : "" };
      out.push(big);
      g[2].forEach(function(s){
        if (s[4] === "live" && !live) return;
        var role = s[1], due = s[3] <= 0 ? add(ddiff(iso(T0), e.start) + s[3]) : add(ddiff(iso(T0), e.end || e.start) + Math.ceil(s[3] * 1.4));
        out.push({ id: uid("T"), eventId: e.id, parentId: big.id, group: g[0], title: s[0], role: role, pic: e[role] || "", due: due, offset: s[3], status: "Chưa làm", proof: s[2], note: "", order: ++order, sample: sample ? "x" : "",
                   hint: s[2] === "link" ? "Dán link kết quả" : s[2] === "image" ? "Ảnh chụp" : s[2] === "file" ? "PDF hoặc ảnh" : "" });
      });
    });
    if (!rnd) return out;
    out.forEach(function(t){
      if (!t.parentId) return;
      var dd = ddiff(iso(T0), t.due), r = rnd(), st;
      if (past) st = (/chuyển đổi/i.test(t.title) && r < .5) ? "Đang làm" : "Xong";
      else if (dd < -3) st = r < .9 ? "Xong" : "Đang làm";
      else if (dd < 0) st = r < .55 ? "Xong" : r < .85 ? "Đang làm" : "Chưa làm";
      else if (dd <= 4) st = r < .2 ? "Xong" : r < .55 ? "Chờ duyệt" : r < .82 ? "Đang làm" : "Chưa làm";
      else if (dd <= 10) st = r < .15 ? "Xong" : r < .4 ? "Đang làm" : "Chưa làm";
      else st = r < .06 ? "Đang làm" : "Chưa làm";
      if (st === "Chờ duyệt" && !t.proof) st = "Đang làm";
      t.status = st; if (r > .93 && st !== "Xong") t.priority = "Cao";
    });
    return out;
  }
  function make(){
    var seed = 11, rnd = function(){ seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    var D = { events: [], tasks: [], files: [], comments: [], meetings: [], checkins: [], log: [], notify: [], plan: {}, people: PEOPLE.map(function(p){ return { pic: p }; }), roles: ["Owner", "Digital", "Design", "Trade", "Sales"],
              status: ["Chưa làm", "Đang làm", "Pending", "Chờ duyệt", "Xong", "Bỏ qua"], groups: TPL.map(function(g){ return { group: g[0], role: g[1] }; }),
              cfg: { mailAssign: true, mailReview: true, mailComment: true, remind: true, remindHour: 8, before: 2, ownerDigest: true, weekly: true, escalate: true, escDays: 3, checkin: true }, book: "", sync: { at: Date.now(), msg: "Bản xem trước — dữ liệu mẫu" } };
    EVS.forEach(function(x, i){
      var e = { id: "EVMAU-" + (i + 1), name: x.name, start: add(x.s), end: add(x.s + x.n), type: x.type, city: x.city, venue: x.venue, organizer: "MMH", purpose: x.purpose, audience: x.audience, scale: x.target + " khách", kpi: x.kpi,
                products: x.products, state: x.state || "", follow: "Có", src: "SAMPLE", cover: x.cover, target: x.target, actual: x.actual || "", budgetPlan: x.budget, budgetActual: x.spent || "", npp: "NPP khu vực (mẫu)", sample: "x", updatedAt: now(), updatedBy: "Hệ thống",
                Owner: x.owner, Digital: MKT[(i + 1) % MKT.length], Design: x.noDesign ? "" : "Đức Anh", Trade: x.type === "Webinar" ? "" : "Hải Yến", Sales: SALES[i % 2] };
      D.events.push(e);
      var ts = tasksFor(e, rnd, true);
      ts.forEach(function(t, j){
        if (!(t.status === "Xong" || t.status === "Chờ duyệt")) return;
        var dn = new Date(t.due + "T00:00:00"); dn.setDate(dn.getDate() - Math.floor(rnd() * 3)); if (dn > T0) dn = new Date(T0);
        var at = iso(dn) + "T" + ("0" + (9 + Math.floor(rnd() * 8))).slice(-2) + ":" + ("0" + Math.floor(rnd() * 60)).slice(-2) + ":00";
        if (t.status === "Xong") t.doneAt = at; t.updatedAt = at; t.updatedBy = t.pic || e.Owner;
        D.log.push({ at: at, by: t.pic || e.Owner, action: "Cập nhật việc", eventId: e.id, taskId: t.id, text: t.title + " · status → " + t.status });
        if (!t.proof) return;
        var im = imgFor(t.title, i + j), f = { id: "FMAU-" + i + "-" + j, eventId: e.id, taskId: t.id, by: t.pic || e.Owner, at: at, sample: "x" };
        if (t.proof === "link"){ f.kind = "link";
          if (/form/i.test(t.title)){ f.name = "Google Form đăng ký (mẫu)"; f.url = "https://docs.google.com/forms/"; }
          else if (/zalo/i.test(t.title)){ f.name = "Nhóm Zalo khách tham dự (mẫu)"; f.url = "https://zalo.me/"; }
          else if (/video/i.test(t.title)){ f.name = "Video recap (mẫu)"; f.url = IMG + (im || "ws-jizai-3.jpg"); f.thumb = f.url; }
          else if (/kế hoạch|đối chiếu|khảo sát/i.test(t.title)){ f.name = /khảo sát/i.test(t.title) ? "Kết quả khảo sát QR (mẫu)" : "Google Sheet (mẫu)"; f.url = "https://docs.google.com/spreadsheets/"; }
          else { f.name = "Bài đăng Facebook (mẫu)"; f.url = IMG + (im || "line-03.png"); f.thumb = f.url; } }
        else if (im){ var ar = artFor(t.title, i); if (ar) im = ar; f.kind = "image"; f.mime = ar ? "image/webp" : /png$/.test(im) ? "image/png" : "image/jpeg"; f.url = ar || IMG + im; f.thumb = f.url; f.name = t.title.split(/[\/(,]/)[0].trim() + " (mẫu)." + im.split(".").pop(); }
        else { f.kind = "file"; f.mime = "application/pdf"; f.url = "sample/tai-lieu-mau.pdf"; f.name = t.title.split(/[\/(,+]/)[0].trim().replace(/\s+/g, "_") + "_(mau).pdf"; }
        D.files.push(f); D.log.push({ at: at, by: f.by, action: f.kind === "link" ? "Thêm link" : "Tải tệp", eventId: e.id, taskId: t.id, text: f.name });
      });
      D.tasks = D.tasks.concat(ts);
      var leaf = ts.filter(function(t){ return t.parentId; }), kv = leaf.filter(function(t){ return /key visual/i.test(t.title); })[0], fm = leaf.filter(function(t){ return /form đăng ký/i.test(t.title); })[0];
      var cAt = function(h){ var d = new Date(Date.now() - h * 3600e3); return iso(d) + "T" + ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2) + ":00"; };
      var cm = function(t, by, txt, h){ D.comments.push({ id: "CMAU-" + i + "-" + D.comments.length, eventId: e.id, taskId: t ? t.id : "", by: by, at: cAt(h), text: txt, mentions: "", sample: "x" }); };
      var past = e.end < iso(T0);
      if (!past && i < 4){
        if (kv && e.Design){ cm(kv, e.Design, "Bản v2 đã chỉnh logo MANI và thêm QR đăng ký. @" + e.Owner + " xem giúp em nhé.", 30 + i * 5); cm(kv, e.Owner, "Ổn rồi, đổi chữ ngày sang màu vàng MANI là duyệt.", 26 + i * 5); }
        if (fm) cm(fm, e.Digital, "Form đã có câu hỏi \"Đồng ý sử dụng dữ liệu\" và trường Nơi công tác.", 50 + i * 3);
        cm(null, e.Owner, (e.Trade ? "@" + e.Trade + " chốt giúp phòng / gian hàng trước thứ Sáu. " : "") + "@" + e.Sales + " cập nhật số khách NPP đăng ký hộ vào nhóm Zalo.", 20 + i * 7);
        cm(null, e.Sales, "NPP báo đã có " + Math.round(x.target * .45) + " khách đăng ký, em gửi danh sách trong nhóm Zalo rồi ạ.", 8 + i * 4);
      }
      if (!past && i < 4){
        D.meetings.push({ id: "MMAU-" + i + "-1", eventId: e.id, date: add(-9 - i), title: "Họp khởi động", attendees: [e.Owner, e.Digital, e.Design, e.Trade, e.Sales].filter(Boolean).join(", "),
          content: "- Chốt chủ đề, KOL và địa điểm.\n- Mục tiêu " + x.target + " khách, ngân sách dự kiến " + Math.round(x.budget / 1e6) + " triệu.\n- NPP hỗ trợ mời khách khu vực.",
          actions: (e.Design ? "@" + e.Design + " gửi key visual bản 1 trước " + add(-2 - i).slice(8) + "/" + add(-2 - i).slice(5, 7) + "\n" : "") + "@" + e.Digital + " mở form đăng ký + nhóm Zalo", by: e.Owner, at: add(-9 - i) + "T15:00:00", sample: "x" });
        D.meetings.push({ id: "MMAU-" + i + "-2", eventId: e.id, date: add(-2), title: "Họp với NPP", attendees: [e.Owner, e.Sales, "NPP (mẫu)"].join(", "),
          content: "- NPP xác nhận " + Math.round(x.target * .45) + " khách đăng ký.\n- Thống nhất chương trình khuyến mại tại sự kiện.\n- Chia ca trực bàn bán hàng.",
          actions: "@" + e.Sales + " gửi danh sách khách trước " + add(1).slice(8) + "/" + add(1).slice(5, 7) + (e.Trade ? "\n@" + e.Trade + " chuẩn bị quà tạm ứng NPP" : ""), by: e.Owner, at: add(-2) + "T10:30:00", sample: "x" });
      }
      if (past) cm(null, e.Owner, "Tổng kết: " + (x.actual || "") + " khách tham dự / mục tiêu " + x.target + ". Báo cáo đã gửi toàn MMH.", 24 * (ddiff(e.end, iso(T0)) - 6));
      /* v2.4 */
      if (!past && i < 3) D.checkins.push({ id: "KMAU-" + i, eventId: e.id, week: wk0(iso(T0)), rag: ["Xanh", "Vàng", "Đỏ"][i], by: e.Owner, at: add(0) + "T09:" + (10 + i) + ":00", sample: "x",
        done: ["Đã chốt KOL, mở form đăng ký, key visual đã duyệt.", "Đã có 60 người đăng ký, bài teaser đã đăng.", "Đã đặt gian hàng, NPP xác nhận tham gia."][i],
        block: ["", "Chưa chốt được link Zoom Webinar bản trả phí.", "Backdrop chưa in kịp, nhà in báo trễ 3 ngày."][i], help: i === 2 ? "Cần duyệt thêm 5 triệu chi phí in gấp." : "",
        next: ["Đăng bài giới thiệu KOL, chốt danh sách check-in.", "Đăng bài đếm ngược, gửi nhắc lịch cho khách.", "Gửi đồ đi Hải Phòng, chốt ca trực gian hàng."][i] });
      if (!past && i < 3) D.checkins.push({ id: "KMAU-" + i + "b", eventId: e.id, week: wk0(add(-7)), rag: "Xanh", by: e.Owner, at: add(-3) + "T16:00:00", sample: "x", done: "Họp khởi động, chốt địa điểm.", block: "", help: "", next: "Mở form đăng ký." });
      if (!past && i === 1){ var bt = leaf.filter(function(t){ return !/Xong|Chờ duyệt/.test(t.status) && t.due >= iso(T0); })[0]; if (bt){ bt.status = "Pending"; bt.block = "Chờ NPP xác nhận số lượng — cần Owner gọi NPP giúp"; bt.updatedAt = add(-1) + "T11:00:00"; } }
      if (past) ts.forEach(function(t){ var n = x.actual || x.target; if (/liên hệ lần đầu/i.test(t.title)){ t.fuTotal = Math.round(n * .4); t.fuDone = Math.round(n * .25); } if (/chuyển đổi/i.test(t.title)){ t.fuTotal = Math.round(n * .4); t.fuOrder = Math.round(n * .07); } });
      if (past && /Bleach/.test(x.name)){ ts.forEach(function(t){ if (t.parentId && t.status !== "Xong"){ t.status = "Xong"; t.doneAt = add(-4) + "T09:00:00"; } }); e.closedAt = add(-3) + "T16:00:00"; e.closedBy = e.Owner; e.closeNote = ""; }
      if (x.late){ e.latePlan = String(compress(e, ts)); }
    });
    D.meetings.forEach(function(m){ noteTasks(D, by(D.events, "id", m.eventId), m, m.by); });
    D.tasks.forEach(function(t){ if (t.noteId && t.due < add(-1) && t.title.indexOf("Mở form") === 0) { t.status = "Xong"; t.doneAt = t.due + "T10:00:00"; } });
    D.comments.forEach(function(c){ c.mentions = PEOPLE.filter(function(n){ return c.text.indexOf("@" + n) >= 0; }).join(", "); });
    D.log.sort(function(a, b){ return a.at < b.at ? -1 : 1; });
    D.notify = [{ at: add(-1) + "T08:10:00", to: "Đức Anh", kind: "daily", subject: "[Sự kiện MKT] Việc cần làm: 2 sắp đến hạn", ok: "Đã gửi", by: "Hệ thống" },
                { at: add(-1) + "T10:22:00", to: "Hải Yến", kind: "assign", eventId: "EVMAU-3", subject: "[Sự kiện MKT] Việc mới: Đặt địa điểm / gian hàng · Triển lãm Răng Hàm Mặt miền Bắc (mẫu)", ok: "Đã gửi", by: "Lan Anh" }];
    D.plan["EVMAU-3"] = { info: { format: "Triển lãm + gian hàng (mẫu)", purpose: "Bán hàng cùng NPP, thu thông tin khách", audience: "Bác sĩ RHM miền Bắc", scale: "300 lượt ghé", speakers: "BS. A (mẫu), BS. B (mẫu)", npp: "NPP khu vực (mẫu)", fee: "Miễn phí", kpi: "120 khách để lại thông tin" },
      tasks: [{ group: "TRUYỀN THÔNG", detail: "Key visual + nội dung chương trình", owner: "MMH", note: "Gửi Sales / NPP mời khách" }, { group: "GIAN HÀNG", detail: "Thiết kế + thi công gian 18m²", owner: "MMH + nhà thầu", note: "" }, { group: "BÁN HÀNG", detail: "Bàn trưng bày, bán hàng của NPP", owner: "NPP + MMH", note: "Bảng giá CTKM riêng" }],
      checklist: [{ group: "Display", item: "Sản phẩm trưng bày các size", qty: "2", unit: "bộ", pic: "Hải Yến", status: "Đã chuẩn bị" }, { group: "Display", item: "Standee A4 chương trình khuyến mại", qty: "2", unit: "cái", pic: "Hải Yến", status: "Chưa chuẩn bị" },
                  { group: "Tài liệu", item: "Brochure", qty: "300", unit: "tờ", pic: "Hải Yến", status: "Chưa chuẩn bị" }, { group: "Quà", item: "Túi vải MANI", qty: "200", unit: "cái", pic: "Hải Yến", status: "Đã chuẩn bị" }],
      agenda: [{ date: add(20), kind: "Trước sự kiện", time: "14:00 - 18:00", detail: "Setup gian hàng", pic: "Hải Yến" }, { date: add(21), kind: "Trong sự kiện", time: "8:00 - 17:00", detail: "Mở gian hàng, demo sản phẩm, thu thông tin khách", pic: "Cả đội" }],
      staff: [{ company: "MANI", name: "Lan Anh", tasks: [{ phase: "Trước sự kiện", task: "Làm việc với BTC, chốt vị trí gian" }, { phase: "Trong sự kiện", task: "Điều phối gian hàng" }] }, { company: "MANI", name: "Hải Yến", tasks: [{ phase: "Trước sự kiện", task: "Thi công + đồ trưng bày" }] }],
      promo: [{ product: "JIZAI", offer: "Mua 3 tặng 1", gift: "Túi vải", qty: "50" }, { product: "Composite", offer: "Giảm 15%", gift: "", qty: "" }], activities: [], sessions: [], gifts: [], results: [] };
    D.plan["EVMAU-6"] = { info: { format: "Hội thảo (mẫu)" }, results: [{ metric: "Khách tham dự", unit: "người", actual: "134" }, { metric: "Đơn hàng tại sự kiện", unit: "đơn", actual: "27" }, { metric: "Khách để lại thông tin", unit: "người", actual: "88" }],
      gifts: [{ npp: "NPP (mẫu)", item: "Túi vải", advance: "100", used: "92", diff: "8", status: "Đã hoàn" }], tasks: [], checklist: [], agenda: [], staff: [], promo: [], activities: [], sessions: [] };
    /* v5.2: bảng "Thông tin làm việc với khách sạn" và bản đồ gian hàng, hư cấu, để mỗi sự kiện mẫu có một bố trí riêng */
    var bang = function(id, L, tb){ var P = D.plan[id] = D.plan[id] || { info: {}, tasks: [], checklist: [], agenda: [], staff: [], promo: [], activities: [], sessions: [], gifts: [], results: [] }; P.layout = L.map(function(r){ return { group: r[0], item: r[1], val: r[2], status: "Đã gửi khách sạn" }; }); if (tb) P.tasks.push({ group: "TRƯNG BÀY", detail: tb, owner: "", note: "" }); };
    bang("EVMAU-1", [["Trong phòng", "Set up bàn ghế", "Bàn nhóm - 40 khách"], ["", "Bục phát biểu", "1 bục"], ["", "Màn hình LED", "2.2m x 4m"], ["", "Bàn ghế bổ sung", "3 bàn + 6 ghế"], ["Ngoài sảnh", "Bàn trưng bày", "3 bàn"], ["", "Backdrop", "2.5m x 5m"], ["", "Bàn Reception", "1 bàn check in"], ["", "Teabreak", "40 suất"]], "MMH: 1 bàn check in + 1 bàn trưng bày\nNam Dũng (mẫu): 1 bàn trưng bày\nMeci (mẫu): 1 bàn trưng bày");
    bang("EVMAU-8", [["Trong phòng", "Set up bàn ghế", "Classroom - 50 khách"], ["", "Bàn chủ tọa", "1 bàn + 2 ghế (góc trái)"], ["", "Bục phát biểu", "1 bục"], ["", "Màn hình LED", "2m x 3.6m"], ["Ngoài sảnh", "Bàn trưng bày", "2 bàn"], ["", "Backdrop", "2.5m x 5m"], ["", "Bàn Reception", "2 bàn check in"], ["", "Teabreak", "50 suất"]], "MMH: 2 bàn check in + 2 bàn trưng bày");
    bang("EVMAU-5", [["Trong phòng", "Set up bàn ghế", "Sáng: Classroom - 30 khách\nChiều: Tách 2 phòng: U shape - 15 khách/phòng"], ["", "Bàn chủ tọa", "Sáng: Không set up\nChiều: 1 bàn + 2 ghế"], ["", "Bục phát biểu", "Sáng: 1 bục\nChiều: Không set up"], ["", "Màn hình LED", "2.1m x 3.8m"], ["Ngoài sảnh", "Bàn trưng bày", "2 bàn"], ["", "Backdrop", "2.5m x 3.6m"], ["", "Bàn Reception", "1 bàn check in"], ["", "Teabreak", "30 suất"]], "MMH: 1 bàn check in + 1 bàn trưng bày\nNam Dũng (mẫu): 1 bàn trưng bày");
    (function(){ var M = [], i, k; for (k = 0; k < 3; k++) for (i = 0; i < 6; i++) [0, 1].forEach(function(h){ var ma = "ABC"[k] + (h * 6 + i + 1); if (ma !== "B12" && ma !== "B11") M.push([ma, -10 + i * 3 + (i > 2 ? 3.4 : 0), -11 + k * 9.4 + h * 3, 0, k]); });
      var bt = { v: 1, ca: [{ yaw: .42, pitch: .74, san: [[0, 0, 32, 32, "sanh"]], tuong: [[-16, -16, 16, -16, 3.2], [-16, -16, -16, 16, 3.2]], cua: [], ghe: [], map: M, "do": [["gh", 6.9, 1.4, 0, { w: 6, d: 3, ma: "B12" }], ["khu", 13.6, -4, 0, { w: 3, d: 9, h: 1.2, ten: "Khu ẩm thực" }]], nen: [["Lối vào chính", 0, 14.4, 1]], dung: { max: 60, v: [[-1, 3.4, 13, 6.2]] } }] };
      D.files.push({ id: "FBT-3", eventId: "EVMAU-3", taskId: "", kind: "link", name: "Bố trí phòng (mô phỏng 3D)", url: "https://example.com/app/?bt=" + btoa(unescape(encodeURIComponent(JSON.stringify(bt)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "") + "#ev-EVMAU-3", by: "Lan Anh", at: add(-3) + "T09:00:00" }); })();
    /* v7.0: kho mẫu, ảnh thiết kế của sự kiện, phân công nhân sự, danh sách đồ: hư cấu, ảnh vẽ bằng mã (không dùng tệp thiết kế thật) */
    (function(){
      var ve = function(w, h, ten, phu, nen, chu, vach){ var L = ten.split("|"), c = Math.min(w * .15, 640 / Math.max.apply(null, L.map(function(x){ return x.length; })) * w / 400); return "data:image/svg+xml;charset=utf-8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + " " + h + '"><rect width="100%" height="100%" fill="' + nen + '"/><rect x="0" y="' + h * .72 + '" width="100%" height="' + h * .28 + '" fill="' + vach + '"/><rect x="' + w * .08 + '" y="' + h * .05 + '" width="' + Math.min(w, h) * .3 + '" height="' + Math.min(w, h) * .13 + '" fill="#FFD400"/><text x="' + (w * .08 + Math.min(w, h) * .15) + '" y="' + (h * .05 + Math.min(w, h) * .095) + '" font-family="Arial" font-weight="700" font-size="' + Math.min(w, h) * .085 + '" text-anchor="middle">MANI</text>' + L.map(function(x, i){ return '<text x="' + w * .08 + '" y="' + (h * .3 + i * c * 1.2) + '" font-family="Arial" font-weight="700" font-size="' + c + '" fill="' + chu + '">' + x + "</text>"; }).join("") + '<text x="' + w * .08 + '" y="' + h * .8 + '" font-family="Arial" font-size="' + c * .42 + '" fill="' + (vach === "#fff" ? "#23394a" : "#fff") + '">' + phu + "</text></svg>"); };
      var sd = [["Jizai", 0, "#0f2f4a", "#fff", "#1E6FA8"], ["Composite", 0, "#f4efe6", "#22384a", "#B07A3C"], ["Bond", 0, "#ffffff", "#22384a", "#2C7A7B"], ["Bleaching", 0, "#dff1fb", "#0f2f4a", "#3E9BCB"], ["IPR", 0, "#22384a", "#ffd400", "#5A84A6"], ["1559L", 0, "#ffffff", "#0f2f4a", "#7A8A3C"], ["Chỉ nha khoa 19, 23", 0, "#eaf3ea", "#22384a", "#3F7F55"], ["Dao nhãn khoa", 1, "#0d2436", "#fff", "#C49A2C"], ["Chỉ nhãn khoa", 1, "#f3f6f8", "#22384a", "#4A6FA5"], ["Mani", 2, "#ffd400", "#111", "#111111"], ["Mani 70 năm", 2, "#ffffff", "#111", "#C62828"], ["Sự kiện mẫu", 3, "#2c4a5e", "#fff", "#FFD400"]], N = ["Nha khoa", "Nhãn khoa", "Thương hiệu", "Sự kiện", "Khác"];
      D.kho = sd.map(function(x, i){ return ["sdmau" + (i + 1), "sd", x[0], N[x[1]], ve(400, 1000, x[0].replace(/ (khoa|năm)/, "|$1").replace(/^Chỉ nha\|/, "Chỉ nha|"), "Mẫu minh họa", x[2], x[3], x[4]), .4, 0, ""]; });
      [["Túi cói", "#efe3cb"], ["Áo mưa", "#ffe27a"], ["Ô", "#cfe1ee"], ["Bình giữ nhiệt", "#dfe7ec"], ["Quạt cầm tay", "#f6ded6"]].forEach(function(x, i){ D.kho.push(["quamau" + i, "qua", x[0], N[2], ve(600, 600, x[0], "Quà tặng mẫu", x[1], "#22384a", "#fff"), 1, 0, ""]); });
      [["Composite", 0], ["Bleaching", 0], ["Jizai", 0], ["Bond", 0], ["Dao nhãn khoa", 1]].forEach(function(x, i){ D.kho.push(["tlmau" + i, "tl", x[0], N[x[1]], ve(620, 877, x[0], "Tài liệu mẫu", "#fff", "#0f2f4a", "#5A84A6"), .71, 0, ""]); });
      [["Hashtag Mani", 2], ["Kệ dao nhãn khoa", 1]].forEach(function(x, i){ D.kho.push(["tbmau" + i, "tb", x[0], N[x[1]], ve(800, 600, x[0], "Đồ trưng bày mẫu", "#eef3f7", "#22384a", "#FFD400"), 1.33, 0, ""]); });
      D.ea = { "EVMAU-5": [["sd", "Sự kiện", ve(400, 1000, "Workshop|Composite|thẩm mỹ", "Bác sĩ báo cáo (mẫu)", "#22384a", "#fff", "#FFD400"), add(-9), .4, 0, "standee (mẫu)"], ["bd", "Backdrop", ve(2000, 1000, "Workshop Composite|thẩm mỹ răng trước", "Hà Nội", "#0f2f4a", "#fff", "#FFD400"), add(-8), 2, [5, 2.5], "backdrop 5mx2.5m (mẫu)"], ["po", "Poster", ve(700, 990, "Workshop|Composite", "Đăng ký tham dự", "#ffffff", "#22384a", "#1E6FA8"), add(-8), .707, 0, "poster (mẫu)"]] };
      var P1 = D.plan["EVMAU-1"], C = function(g, c, L){ L.forEach(function(x){ P1.checklist.push({ group: g, category: c, item: x[0], qty: x[1], unit: x[2] || "cái", pic: x[3] || "", status: x[4] || "Đã chuẩn bị" }); }); };
      C("Display", "Standee 80x200", [["Standee Composite", "1"], ["Standee Bond", "1"], ["Standee MANI", "1"]]); C("Display", "Bàn trưng bày", [["Composite đủ màu", "1", "bộ"], ["Hashtag Mani", "2"], ["Mô hình răng trước", "4"]]); C("Tài liệu", "Tài liệu", [["Catalogue Composite", "40", "quyển"], ["Flyer Bond", "40", "tờ"], ["Phiếu khảo sát", "40", "tờ", "", "Chưa chuẩn bị"]]); C("Gift", "Quà tặng", [["Túi cói", "40"], ["Áo mưa", "40"], ["Bình giữ nhiệt", "6", "cái", "", "Chưa chuẩn bị"]]);
      P1.staff = [["MANI", "Trần Lan Anh", "Trước sự kiện", "Kiểm tra sân khấu, âm thanh", "Trong sự kiện", "MC\nXử lý phát sinh"], ["MANI", "Phạm Hải Yến", "Trước sự kiện", "Chuẩn bị đồ MKT", "Trong sự kiện", "Check-in khách, phát tài liệu, thẻ đeo"], ["MANI", "Lê Minh Khôi", "", "", "Trong sự kiện", "Chụp ảnh, đăng story"], ["MANI", "Vũ Quốc Bảo", "", "", "Trong sự kiện", "Trưng bày sản phẩm, tư vấn"], ["MANI", "Đỗ Thu Hà", "", "", "Trong sự kiện", "Hỗ trợ học viên thực hành\nTặng quà, thu khảo sát"], ["Nam Dũng (mẫu)", "Hoàng Nam", "", "", "Trong sự kiện", "Bán hàng"]].map(function(x){ return { company: x[0], name: x[1], tasks: [[x[2], x[3]], [x[4], x[5]]].filter(function(t){ return t[1]; }).map(function(t){ return { phase: t[0], task: t[1] }; }) }; });
    })();
    /* v2.1: dữ liệu file MKT Offline / Digital (giống backend MKT_EventHubLink.gs) — hư cấu */
    D.link = {};
    D.events.forEach(function(e, i){
      var x = EVS[i], past = e.end < iso(T0), sheet = "https://docs.google.com/spreadsheets/";
      var reg = Math.round(x.target * (past ? 1.2 : .55)), conf = past ? Math.max(Math.round(reg * .82), (x.actual || 0) + 3) : 0, okc = past ? Math.min(conf, x.actual || Math.round(conf * .95)) : 0;
      var L = { off: { src: past ? "R" : "P", row: 40 + i, url: sheet, name: e.name, start: e.start, end: e.end, type: e.type, form: e.type === "Webinar" ? "Webinar" : "Trực tiếp", segment: /nhãn/i.test(e.name) ? "Surgical" : "Dental",
                       topic: x.purpose, product: e.products, kol: "BS. A (mẫu)", partner: "NPP khu vực (mẫu)", place: e.city, plan: "Approved", action: past ? "As planned" : "", folderUrl: "https://drive.google.com/drive/",
                       review: past ? "Khách quan tâm nhiều tới phần thực hành; nên tăng thời lượng hands-on và chuẩn bị thêm bộ mẫu (mẫu)." : "", tPart: x.target, aPart: past ? okc : "", tJ: /JIZAI/.test(e.products) ? 20 : "", aJ: past && /JIZAI/.test(e.products) ? 14 : "",
                       tC: /Composite/.test(e.products) ? 15 : "", aC: past && /Composite/.test(e.products) ? 17 : "", amount: past ? 86500000 : "", proof: past ? "https://drive.google.com/file/" : "" },
                cust: { reg: reg, conf: conf, ok: okc, sign: e.type === "Webinar" ? 0 : conf, zoom: e.type === "Webinar" ? conf : 0, url: sheet }, postsUrl: sheet, designsUrl: sheet };
      var P = [["Teaser", "Image", -14], ["Giới thiệu KOL", "Image", -10], ["Countdown", "Video", -3], ["Recap / cảm ơn", "Album", 1]];
      L.posts = P.map(function(p, k){ var d = add(x.s + p[2]), up = d < iso(T0) && !(k === 2 && i === 0);
        return { k: p[0], f: p[1], pl: "Event", pg: /nhãn/i.test(e.name) ? "MMH Surgical" : "MMH Dental", m: "", d: d, a: up ? d : "", st: up ? "On air đúng hạn" : "", n: "", lk: up ? IMG + imgFor(/teaser|giới thiệu/i.test(p[0]) ? "teaser" : "cảm ơn", k + i) : "", row: 100 + i * 5 + k }; });
      L.designs = [["Key visual", 1, -21], ["Standee", 2, -10], ["Backdrop", 1, -10]].filter(function(d){ return e.type !== "Webinar" || d[0] === "Key visual"; }).map(function(d, k){ var dl = add(x.s + d[2]), dn = dl < iso(T0);
        return { task: e.name + " - " + d[0], type: d[0], qty: d[1], dl: dl, st: dn ? "Completed" : "In progress", chk: dn ? "On time" : "", res: "", lk: dn ? IMG + imgFor(/key/i.test(d[0]) ? "key visual" : d[0].toLowerCase(), i) : "", done: dn ? dl : "", pic: "Đức Anh", req: e.Owner, pts: 2, row: 200 + i * 5 + k }; });
      D.link[e.id] = L;
    });
    /* v3.0 — đối tác / NPP, số đăng ký theo ngày, thông báo đối tác (mẫu) */
    D.partners = []; D.pnotice = []; D.reg = {};
    /* v8.0: ai mời × hoàn tất hay chưa, đếm như máy chủ (MKT_EventHubTuyen.gs) */
    var khMau = function(src, past){ var o = { m: [0, 0, 0, 0], n: [0, 0, 0, 0], k: [0, 0, 0, 0], u: [0, 0, 0, 0] }, ng = Object.keys(src).map(function(s){ var n = src[s], c = past ? 0 : Math.round(n * .34), l = /MANI/.test(s) ? "m" : /NPP/.test(s) ? "n" : /Trường/.test(s) ? "k" : "u", a = [n - c, c, n > 5 ? 1 : 0, Math.round(c * .4)]; a.forEach(function(v, i){ o[l][i] += v; }); return [l === "u" ? "(không ghi)" : s, l].concat(a); }); return { tt: 1, ck: 1, o: o, ng: ng.sort(function(a, b){ return b[2] + b[3] - a[2] - a[3]; }) }; };
    D.events.forEach(function(e, i){
      var x = EVS[i], st = new Date(e.start + "T00:00:00"), past = e.end < iso(T0), web = e.type === "Webinar";
      var NP = web ? [["NPP Nam Dũng (mẫu)", "Nam Dũng", .35]] : [["NPP Nam Dũng (mẫu)", "Nam Dũng", .4], ["NPP Meci (mẫu)", "Meci", .25]];
      if (i === 2) NP.push(["Trường ĐH Y (mẫu)", "Trường", .15]);
      NP.forEach(function(n, k){ D.partners.push({ id: "PMAU" + i + k, eventId: e.id, name: n[0], kind: /Trường/.test(n[0]) ? "Trường / Viện" : "NPP", contact: ["Anh Hùng", "Chị Lan", "Thầy Minh"][k], email: "doitac" + (k + 1) + "@example.com", cc: "",
        quota: Math.round(x.target * n[2]), srcKey: n[1], token: ("0000000000000000" + (i * 7 + k * 3 + 1).toString(16)).slice(-14) + "aa", active: "Có", note: "", by: x.owner, at: now(), sample: "x" }); });
      var days0 = {}, src = {}, reg = 0, lowE = i === 1, SRC = NP.map(function(n){ return n[0].replace(/ \(mẫu\)/, ""); }).concat(["Fanpage MANI", "Đăng ký trực tiếp"]);
      for (var k = 34; k >= -1; k--){ var d = new Date(st); d.setDate(d.getDate() - k); var di = iso(d); if (di > iso(T0)) break;
        var nn = Math.max(0, Math.round(x.target * (k > 21 ? .012 : k > 7 ? .028 : .045) * (lowE ? .55 : 1) + ((i + k) % 3) - 1)); if (!nn) continue; days0[di] = nn; reg += nn;
        for (var j = 0; j < nn; j++){ var sname = SRC[(i + k + j) % SRC.length]; src[sname] = (src[sname] || 0) + 1; } }
      if (x.s > 60) { days0 = {}; src = {}; reg = 0; }
      D.reg[e.id] = reg || x.s <= 60 ? { via: "file", reg: reg, conf: past ? Math.round(reg * .8) : 0, f: { reg: reg, days: days0, src: src, cols: ["time", "phone", "name", "src", "conf"], file: "Đăng ký " + e.name, sheet: "Câu trả lời biểu mẫu 1" }, hist: {}, at: now() } : {};
      if (x.s > 60) D.reg[e.id] = {};
      else { D.reg[e.id].f.kh = khMau(src, past); e.regUrl = "https://docs.google.com/spreadsheets/d/MAU" + i + "/edit"; }
    });
    /* v9.6: đọc file đăng ký theo EVENT NAME, khoảng ngày như máy chủ (MKT_EventHubDangKy.gs). Mỗi file mẫu có thêm 38 dòng của đợt cũ để trống EVENT NAME và 21 dòng của một sự kiện khác. */
    REGX = {}; var GOC = {}, boMau = function(e){ return String(e.name).replace(/\s*\(mẫu\)\s*$/, ""); }, goc = function(e){ return GOC[e.id] || GOC["t:" + boMau(e)]; };   /* bài hướng dẫn đổi mã sự kiện mẫu ⇒ tìm thêm theo tên */ Object.keys(D.reg).forEach(function(k){ if (D.reg[k].f) GOC[k] = GOC["t:" + boMau(D.events.filter(function(e){ return e.id === k; })[0])] = JSON.parse(JSON.stringify(D.reg[k])); });
    var tenF = function(e){ return e.start.replace(/-/g, "") + " " + boMau(e) + (e.city ? "_" + e.city : ""); }, KHAC = "20261019 Jizai_Workshop_Đợt trước (mẫu)", chia = function(src, a, b){ var o = {}, du = b, K = Object.keys(src); K.forEach(function(k, i){ var v = i === K.length - 1 ? du : Math.min(du, Math.round(src[k] * b / Math.max(1, a))); o[k] = v; du -= v; }); return o; };
    REGX.doc = function(e, url, L){
      if (url && /\/forms\//.test(url)) return { issue: "Đây là link Form — mở Form ▸ Câu trả lời ▸ Liên kết với Trang tính, rồi dán link file Sheet đó." }; if (url && !/\/d\//.test(url)) return { issue: "Link chưa đúng — dán link Google Sheet câu trả lời của Form đăng ký." };
      L = L || {}; var G = goc(e) || GOC[Object.keys(GOC)[0]], g = G.f, kieu = L.e === "*" ? "tab" : "ten", ten = L.e && L.e !== "*" ? L.e : goc(e) ? tenF(e) : "", la = L.e === KHAC, days = {}, n0 = {}, x = { kieu: kieu, ten: kieu === "ten" ? ten : "", cach: L.e ? "chon" : "dung", tu: L.t || "", den: L.d || "", dong: 0, ngoai: 0, kn: 0, trong: 38, khac: 21, d0: "", d1: "" };
      if (la){ n0[add(-70)] = 12; n0[add(-68)] = 9; x.khac = g.reg; } else if (ten || kieu === "tab") Object.keys(g.days).forEach(function(k){ n0[k] = g.days[k]; }); if (kieu === "tab"){ n0[add(-150)] = 38; n0[add(-69)] = 21; x.trong = x.khac = 0; }
      Object.keys(n0).sort().forEach(function(k){ if ((L.t && k < L.t) || (L.d && k > L.d)){ x.ngoai += n0[k]; return; } days[k] = n0[k]; x.dong += n0[k]; x.d0 = x.d0 || k; x.d1 = k; });
      var src = x.dong === g.reg ? JSON.parse(JSON.stringify(g.src)) : chia(g.src, g.reg, x.dong), kh = khMau(src, e.end < iso(T0)), c = kh.ng.reduce(function(a, q){ return a + q[2]; }, 0), huy = kh.ng.reduce(function(a, q){ return a + q[4]; }, 0), out = { reg: x.dong, conf: e.end < iso(T0) && x.dong === g.reg ? G.conf : c, cancel: huy, days: days, src: src, kh: kh, cols: g.cols, file: "Data đăng ký sự kiện (mẫu)", sheet: "Tab mẫu", loc: x };
      x.dong += huy; if (kieu === "ten" && !ten) x.chua = 1; out.ds = (goc(e) ? [{ ten: tenF(e), n: g.reg + huy, d0: Object.keys(g.days).sort()[0], d1: Object.keys(g.days).sort().pop(), tab: "Tab mẫu" }] : []).concat([{ ten: KHAC, n: 21, d0: add(-70), d1: add(-68), tab: "Tab mẫu" }]); return out;
    };
    REGX.ghi = function(e){ var L = {}, c; try { L = JSON.parse(e.regLoc || "{}"); } catch(x){} if (e.regOn === "Không"){ D.reg[e.id] = { off: 1, reg: 0, conf: 0, via: "", hist: {}, at: now() }; return null; } if (!e.regUrl && !L.e && !goc(e)){ D.reg[e.id] = {}; return null; } c = REGX.doc(e, e.regUrl, L); var ds = c.ds; delete c.ds;
      if (c.issue) D.reg[e.id] = { via: "", reg: 0, issue: c.issue, at: now() }; else D.reg[e.id] = { via: "file", reg: c.reg, conf: c.conf, f: c, hist: {}, at: now(), url: e.regUrl || "" }; return { issue: c.issue || "", reg: c.reg, conf: c.conf, cancel: c.cancel, cols: c.cols, file: c.file, sheet: c.sheet, loc: c.loc, ds: ds || [] }; };
    D.events.forEach(function(e){ if (goc(e)) REGX.ghi(e); });
    var e0 = D.events[0], e1 = D.events[1];
    D.partners.filter(function(p){ return p.eventId === e0.id; }).forEach(function(p, k){ D.pnotice.push({ id: "PNM" + k, key: "", eventId: e0.id, ruleId: "prog", partnerId: p.id, to: p.email, cc: "", subject: "Cập nhật tuyển sinh: " + e0.name, mode: "confirm", status: "Chờ gửi", due: iso(T0), sentAt: "", by: "Hệ thống", note: "", sample: "x" }); });
    D.partners.filter(function(p){ return p.eventId === e1.id; }).forEach(function(p, k){ D.pnotice.push({ id: "PNH" + k, key: "", eventId: e1.id, ruleId: "prog", partnerId: p.id, to: p.email, cc: "", subject: "Cập nhật tuyển sinh: " + e1.name, mode: "confirm", status: "Đã gửi", due: add(-3), sentAt: add(-3) + "T09:12:00", by: e1.Owner, note: "", sample: "x", lot: "LMAU1", co: 1, body: "Kính gửi " + p.contact + ",\n\nMANI Medical Hanoi xin cập nhật tình hình đăng ký sự kiện " + e1.name + ".\n\nTổng số khách đăng ký: " + Math.max(0, D.reg[e1.id].reg - 3) + " / mục tiêu " + e1.target + "\n\nTrân trọng,\n" + e1.Owner, snap: JSON.stringify({ r: Math.max(0, D.reg[e1.id].reg - 3), t: e1.target, tt: 1, ck: 1, ok: Math.round((D.reg[e1.id].reg - 3) * .6), cho: D.reg[e1.id].reg - 3 - Math.round((D.reg[e1.id].reg - 3) * .6), m: D.reg[e1.id].f.kh.o.m[0], n: D.reg[e1.id].f.kh.o.n[0] }) }); });
    return D;
  }
  var D = window.EH_DEMO_DATA || make();
  var AS = decodeURIComponent((/[?&]as=([^&]+)/.exec(location.search) || [])[1] || "") || (window.EH_DEMO_AS || MGR);
  var ME = { pic: AS, manager: AS === MGR || !!window.EH_DEMO_MGR, admin: AS === MGR, level: "" };
  var canEv = function(e){ return ME.manager || (e && e.Owner === ME.pic); };
  var ok = function(o){ return new Promise(function(r){ setTimeout(function(){ r(JSON.parse(JSON.stringify(Object.assign({ ok: true }, o)))); }, 160); }); };
  var log = function(a, e, t, x){ D.log.push({ at: now(), by: ME.pic, action: a, eventId: e || "", taskId: t || "", text: x }); };
  var N = [];
  /* email giả: dữ liệu mẫu ⇒ không "gửi"; sự kiện tạo mới trên bản xem trước ⇒ ghi vào "Email đã gửi" */
  var mail = function(to, kind, ev, task, subj){ if (!to || to === ME.pic) return; if (ev && ev.sample){ N.push({ pic: to, ok: "Dữ liệu mẫu — không gửi email thật" }); return; }
    D.notify.push({ at: now(), to: to, kind: kind, eventId: ev ? ev.id : "", taskId: task ? task.id : "", subject: "[Sự kiện MKT] " + subj, ok: "Đã gửi", by: ME.pic }); N.push({ pic: to, ok: "Đã gửi" }); };
  var reply = function(o){ var m = N.slice(); N = []; var seen = {}; o.mailed = m.filter(function(x){ if (seen[x.pic]) return false; seen[x.pic] = 1; return true; }); return ok(o); };
  /* v3.0 — số tuyển sinh + email đối tác (giống MKT_EventHubGate.gs) */
  var PACE = [[30, 0], [21, .3], [14, .5], [7, .8], [3, 1]];
  function paceAt(e){ var n = Math.round((new Date(e.start + "T00:00:00") - T0) / 864e5); if (n >= 30) return 0; if (n <= 3) return 1; for (var i = 1; i < PACE.length; i++) if (n >= PACE[i][0]){ var a = PACE[i - 1], b = PACE[i]; return a[1] + (b[1] - a[1]) * (a[0] - n) / (a[0] - b[0]); } return 1; }
  function nk(s){ return String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim(); }
  var REGX;   /* v9.6: đọc thử, ghi nguồn đăng ký (gán ở phần dựng dữ liệu mẫu) */
  function pStats(e){ var R = D.reg[e.id] || {}, src = (R.f && R.f.src) || {}, tgt = +e.target || 0, reg = +R.reg || 0, pace = paceAt(e);
    return { target: tgt, reg: reg, conf: +R.conf || 0, pct: tgt ? Math.round(reg / tgt * 100) : 0, paceN: Math.round(tgt * pace), dleft: Math.round((new Date(e.start + "T00:00:00") - T0) / 864e5),
      byP: D.partners.filter(function(p){ return p.eventId === e.id; }).map(function(p){ var key = nk(p.srcKey || p.name), n = 0; Object.keys(src).forEach(function(s){ var k = nk(s); if (k && (k.indexOf(key) >= 0 || key.indexOf(k) >= 0)) n += src[s]; }); return { id: p.id, quota: +p.quota || 0, n: R.f ? n : null }; }) }; }
  function pMail(e, pt, rule, intro){ var st = pStats(e), mine = st.byP.filter(function(b){ return b.id === pt.id; })[0] || {}, link = new URL("doi-tac.html?k=" + pt.token + "&demo=1", location.href).href;
    var dmy = function(s){ var d = new Date(s + "T00:00:00"); return ["Chủ nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"][d.getDay()] + ", " + s.slice(8) + "/" + s.slice(5, 7) + "/" + s.slice(0, 4); };
    var rows = [["Sự kiện", e.name], ["Thời gian", dmy(e.start) + (e.end && e.end !== e.start ? " – " + dmy(e.end) : "") + (st.dleft >= 0 ? " (còn " + st.dleft + " ngày)" : "")], ["Địa điểm", [e.venue, e.city].filter(Boolean).join(", ")]].concat(e.regOn === "Không" ? [] : [
      ["Tổng số đăng ký", st.reg + (st.target ? " / mục tiêu " + st.target + " (" + st.pct + "%)" : "")]]);
    if (e.regOn !== "Không" && mine.n != null) rows.push(["Đăng ký qua " + pt.name, mine.n + (mine.quota ? " / chỉ tiêu " + mine.quota + " (" + Math.round(mine.n / mine.quota * 100) + "%)" : "")]);
    var lead = intro || (rule === "final" ? (st.dleft === 1 ? "MANI Medical Hanoi xin thông báo sự kiện diễn ra vào ngày mai, thông tin chi tiết như sau:" : "MANI Medical Hanoi xin thông báo lịch sự kiện, thông tin chi tiết như sau:") : rule === "low" ? "MANI Medical Hanoi xin thông báo số khách đăng ký qua Quý đối tác hiện chưa đạt chỉ tiêu đã thống nhất, thông tin chi tiết như sau:" : "MANI Medical Hanoi xin gửi Quý đối tác cập nhật tuyển sinh của sự kiện như sau:");
    var h = function(x){ return String(x).replace(/[&<>"]/g, function(c){ return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
    var html = '<div style="font-family:Aptos,Calibri,Arial,sans-serif;font-size:14px;line-height:1.55;color:#232C36"><p>Kính gửi Quý đối tác ' + h(pt.name) + (pt.contact ? " (" + h(pt.contact) + ")" : "") + ",</p><p>" + h(lead) + '</p><table style="border-collapse:collapse;margin:4px 0 14px">' +
      rows.map(function(r){ return '<tr><td style="padding:5px 14px 5px 0;color:#4F5B68;border-bottom:1px solid #E3EAF2">' + h(r[0]) + '</td><td style="padding:5px 0;font-weight:600;border-bottom:1px solid #E3EAF2">' + h(r[1]) + "</td></tr>"; }).join("") + "</table>" + (e.regOn === "Không" ? "" : "<p>Quý đối tác có thể xem số đăng ký cập nhật hằng ngày tại: <a href=\"" + link + "\">" + link + "</a></p>") + "<p>Mọi trao đổi xin vui lòng phản hồi email này.</p><p>Trân trọng,<br><b>" + h(e.Owner) + "</b><br>Marketing · MANI Medical Hanoi</p></div>";
    return { to: pt.email, cc: [pt.cc, e.Owner ? "email của " + e.Owner : ""].filter(Boolean).join(", "), subject: (rule === "final" ? "Thông báo lịch sự kiện: " : rule === "thieu" || rule === "low" ? "Thông báo số khách còn thiếu: " : "Cập nhật tuyển sinh: ") + e.name, html: html, from: e.Owner,
      text: "Kính gửi Quý đối tác " + pt.name + ",\n\n" + lead + "\n\n" + rows.map(function(r){ return "- " + r[0] + ": " + r[1]; }).join("\n") + (e.regOn === "Không" ? "" : "\n\nXem số đăng ký cập nhật hằng ngày: " + link) + "\n\nTrân trọng,\n" + e.Owner + "\nMarketing · MANI Medical Hanoi" }; }
  /* v4.5 — mẫu việc BỊA theo bố cục SOP "Master v3" (7 loại việc, 4 giai đoạn, đầu mục cần nộp). Mẫu thật máy chủ đọc từ Google Sheet, không chép vào kho công khai. */
  var FORM9 = (function(){
    var PH = ["Trước sự kiện – Kế hoạch", "Trước sự kiện – Triển khai", "Trong sự kiện", "Sau sự kiện"];
    var off = function(x){ var m = /^D([+-]\d+)?$/.exec(x); return m ? +(m[1] || 0) : null; };
    var mk = function(fk, rows){ var phases = PH.map(function(n, i){ return { no: String(i + 1), name: n, tasks: [] }; });
      rows.forEach(function(r, i){ var ph = phases[r[0] - 1], c = /^\(Nếu ([^)]*)\)\s*/.exec(r[2]), s = off(r[4]), e = off(r[5]);
        var t = { no: String(i + 1), type: r[1], title: c ? r[2].slice(c[0].length) : r[2], pic: r[3], s: s, e: e, sText: r[4], eText: r[5], res: r[6].split("; ") };
        if (c) t.cond = c[1]; if (r[7]) t.freq = r[7]; if (r[8]) t.form = r[8]; if (r[9]) t.note = r[9];
        if (s === 0 && r[0] === 4) t.sC = 1; if (e === 0 && r[0] >= 3) t.eC = 1; if (r[5] === "Trong tháng") t.eM = 1;
        t.key = fk + "|" + ph.no + "|" + nk(t.title); ph.tasks.push(t); });
      return { label: fk, phases: phases.filter(function(p){ return p.tasks.length; }) }; };
    var G = "https://docs.google.com/spreadsheets/d/MAU/edit";
    var chung = function(ten){ return [
      [1, "plan", "Chốt chủ đề, ngày, số khách dự kiến", "Lan Anh", "D-60", "D-55", "Chủ đề, ngày; số khách; lý do tổ chức"],
      [1, "plan", "Lập ngân sách quý", "Hải Yến", "Đầu quý", "Đầu quý", "Ngân sách theo hạng mục; người duyệt", "Hằng quý", "Bảng ngân sách (mẫu) | " + G],
      [1, "kol", "Chốt báo cáo viên, chủ đề trình bày", "Lan Anh", "D-55", "D-45", "Tên báo cáo viên; chủ đề; lịch di chuyển"],
      [1, "logi", "So sánh và chốt địa điểm", "Hải Yến", "D-55", "D-45", "Bảng so sánh 3 nơi; địa điểm đã chốt", "", "Bảng so sánh địa điểm (mẫu)"],
      [1, "plan", "Phân công nhân sự trước, trong, sau " + ten, "Lan Anh", "D-50", "D-45", "Bảng phân công"],
      [1, "plan", "Họp duyệt kế hoạch tổng thể", "Lan Anh", "D-45", "D-42", "Kế hoạch đã duyệt; biên bản họp", "", "", "Duyệt xong mới ký hợp đồng"],
      [2, "kol", "Hợp đồng KOL: soạn, trình ký", "Lan Anh", "D-42", "D-32", "Hợp đồng đã ký"],
      [2, "logi", "(Nếu báo cáo viên ở tỉnh khác) Đặt vé, khách sạn", "Hải Yến", "D-35", "D-21", "Vé khứ hồi; xác nhận phòng"],
      [2, "design", "Thiết kế poster, bài đăng tuyển sinh", "Đức Anh", "D-40", "D-32", "File in; file đăng; bản đã duyệt", "", "Phiếu yêu cầu thiết kế (mẫu) | " + G, "Gửi yêu cầu ngay sau khi duyệt kế hoạch"],
      [2, "comm", "Mở form đăng ký (có mục đồng ý dữ liệu)", "Minh Khoa", "D-32", "D-30", "Link form; link bảng trả lời"],
      [2, "comm", "Đăng bài tuyển sinh", "Minh Khoa", "D-30", "D-1", "Link từng bài", "Theo lịch đăng", "Lịch nội dung (mẫu)"],
      [2, "comm", "Cập nhật số đăng ký cho đội", "Minh Khoa", "D-30", "D-1", "Số đăng ký; mức đạt so với mục tiêu", "Hằng tuần"],
      [2, "print", "In và nghiệm thu ấn phẩm", "Minh Khoa", "D-9", "D-5", "Biên bản nghiệm thu; ảnh ấn phẩm"],
      [2, "data", "Rà soát dữ liệu khách đăng ký", "Lan Anh", "D-7", "D-5", "Danh sách đủ thông tin; danh sách cần bổ sung"],
      [2, "kol", "Họp với NPP trước sự kiện", "Lan Anh", "D-7", "D-3", "Biên bản họp"],
      [2, "logi", "(Nếu ngoài Hà Nội) Gửi đồ đến địa điểm", "Hải Yến", "D-6", "D-3", "Phiếu gửi hàng; ảnh khi nhận"],
      [2, "logi", "Set up địa điểm", "Hải Yến", "D-1", "D-1", "Ảnh set up"]]; };
    var sau = [
      [4, "logi", "Thu dọn, kiểm đếm hàng", "Hải Yến", "D", "D", "Số lượng mang về; hàng hỏng, thiếu"],
      [4, "comm", "Đăng bài cảm ơn, lưu ảnh vào folder", "Minh Khoa", "D+1", "D+2", "Link bài; link folder ảnh"],
      [4, "data", "Đối chiếu dữ liệu khách tham dự", "Lan Anh", "D+1", "D+3", "Danh sách đã bỏ trùng"],
      [4, "data", "Lập báo cáo sự kiện", "Lan Anh", "D+2", "D+4", "Số khách; doanh số; bài học"],
      [4, "logi", "Tổng hợp chi phí thực tế", "Hải Yến", "D+1", "Trong tháng", "Bảng chi phí; hoá đơn"],
      [4, "data", "Follow-up khách quan tâm", "Sales team", "D+1", "D+14", "Khách đã liên hệ; đơn hàng", "Hằng tuần"]];
    return { ok: true, v3: 3, sheet: "Master v3 (mẫu)", tabs: ["Exhibition", "Seminar", "Workshop"], at: now(), newer: 0, srcUrl: G, forms: {
      EXHIBITION: mk("EXHIBITION", chung("triển lãm").slice(0, 7).concat([
        [2, "design", "Thiết kế gian hàng", "Đức Anh", "D-60", "D-30", "Phối cảnh; bản vẽ đã duyệt"], [2, "logi", "Đăng ký thẻ nhân sự gian hàng", "Hải Yến", "D-21", "Theo hạn ban tổ chức", "Danh sách nhân sự"], [2, "print", "Chuẩn bị hàng trưng bày", "Minh Khoa", "D-21", "D-3", "Danh sách hàng; phiếu xuất"],
        [2, "kol", "(Nếu có hội thảo vệ tinh) Chốt lịch phiên trình bày", "Lan Anh", "D-40", "D-30", "Lịch phiên"],
        [3, "logi", "Trực gian hàng, tư vấn", "Sales team", "D", "D", "Số khách tư vấn", "Hằng ngày"], [3, "data", "Thu lead có đồng ý dữ liệu", "Lan Anh / Minh Khoa", "D", "D", "Số lead; danh sách lead", "Hằng ngày"], [3, "comm", "Chụp ảnh, quay video", "Minh Khoa", "D", "D", "Link folder ảnh", "Hằng ngày"]], sau)),
      SEMINAR: mk("SEMINAR", chung("hội thảo").concat([[3, "logi", "Check-in: ký xác nhận tham dự", "Sales team", "D", "D", "Danh sách đã ký"], [3, "comm", "Dẫn chương trình", "MMH Team", "D", "D", "Kịch bản đã dùng"], [3, "data", "Khảo sát sau sự kiện (QR)", "Minh Khoa", "D", "D", "Link kết quả"], [3, "comm", "Chụp ảnh, quay video", "Lan Anh / Minh Khoa", "D", "D", "Link folder ảnh"]], sau)),
      WORKSHOP: mk("WORKSHOP", chung("workshop").concat([[2, "logi", "Chuẩn bị đồ thực hành", "Hải Yến", "D-21", "D-7", "Danh sách đồ; số lượng theo bàn", "", "Danh mục đồ thực hành (mẫu)"], [3, "logi", "Check-in: ký xác nhận tham dự", "Sales team", "D", "D", "Danh sách đã ký"], [3, "logi", "Hỗ trợ bàn thực hành", "Sales team", "D", "D", "Phân bàn"], [3, "data", "Khảo sát sau sự kiện (QR)", "Minh Khoa", "D", "D", "Link kết quả"], [3, "comm", "Chụp ảnh, quay video", "Lan Anh / Minh Khoa", "D", "D", "Link folder ảnh"]], sau)) } };
  })();
  /* tạo việc từ mẫu — cùng luật máy chủ (MKT_EventHubFormV3.gs ▸ ehV3Fields_) */
  var ROLE9 = { plan: "Owner", kol: "Owner", comm: "Digital", design: "Design", print: "Design", logi: "Trade", data: "Owner" };
  function shift9(s, n){ var b = new Date(s + "T00:00:00"); b.setDate(b.getDate() + n); return iso(b); }
  function due9(e, o, u){ if (o === "" || o == null) return ""; var en = e.end || e.start; if (u === "Cuối tháng"){ var z = new Date(en + "T00:00:00"); return iso(new Date(z.getFullYear(), z.getMonth() + 1, 0)); } return shift9(u === "Ngày cuối" || o > 0 ? en : e.start, +o); }
  function start9(e, so){ var m = /^([SC])([+-]?\d+)$/.exec(so || ""); return m ? shift9(m[1] === "C" ? (e.end || e.start) : e.start, +m[2]) : ""; }
  function co9(raw, pic){ return String(raw).split("/").map(function(x){ return x.trim(); }).filter(function(x){ return x !== pic; }).join(" / "); }
  function v3Fields(e, t, p){ var o = t.eM ? 0 : t.e != null ? t.e : t.eText ? "" : t.s == null ? "" : t.s, u = t.eM ? "Cuối tháng" : t.eC ? "Ngày cuối" : "", so = t.s == null ? "" : (t.sC || t.s > 0 ? "C" : "S") + (t.s > 0 ? "+" : "") + t.s, man = p.due || "";
    if (man){ o = ""; u = ""; }
    return { pic: p.pic || "", pic2: !p.pic || /team/i.test(t.pic) || t.pic.indexOf(p.pic) >= 0 ? co9(t.pic, p.pic) : "", due: man || due9(e, o, u), offset: o, unit: u, dueManual: man ? "x" : "", startAt: start9(e, so), sOffset: so, hint: o === "" && !man ? t.eText : "",
      type: t.type, role: ROLE9[t.type], freq: t.freq || "", deliver: t.res.join("; "), got: "", proof: "file", form: t.form || "", tnote: t.note || "" }; }
  function form9Of(e){ return FORM9.forms[/triển lãm|trien lam|exhib/i.test(e.type) ? "EXHIBITION" : /workshop/i.test(e.type) ? "WORKSHOP" : "SEMINAR"]; }
  function pick9(e, picks, late){
    var want = {}, out = [], par = {}, have = {}, ord = 0; picks.forEach(function(x){ want[x.key] = x; });
    D.tasks.forEach(function(t){ if (t.eventId !== e.id) return; ord = Math.max(ord, +t.order || 0); if (!t.parentId && t.phase) par[t.phase] = t.id; else have[nk(t.title)] = 1; });
    form9Of(e).phases.forEach(function(ph){ var pn = ph.no + " · " + ph.name, ch = ph.tasks.filter(function(t){ return want[t.key] && !have[nk(t.title)]; }); if (!ch.length) return;
      if (!par[pn]){ par[pn] = uid("T"); out.push({ id: par[pn], eventId: e.id, parentId: "", group: pn, title: ph.name, pic: e.Owner || "", due: "", status: "Chưa làm", order: ++ord, phase: pn, sample: e.sample || "", updatedAt: now(), updatedBy: ME.pic }); }
      ch.forEach(function(t){ out.push(Object.assign({ id: uid("T"), eventId: e.id, parentId: par[pn], group: pn, title: t.title, status: "Chưa làm", note: "", order: ++ord, phase: pn, formKey: "v3", milestone: "-", sample: e.sample || "", updatedAt: now(), updatedBy: ME.pic }, v3Fields(e, t, want[t.key]))); }); });
    if (late === "nen"){ var lp = compress(e, out); if (lp && !e.latePlan) e.latePlan = String(lp); }
    D.tasks = D.tasks.concat(out); return out;
  }
  /* 1 sự kiện mẫu dùng sẵn việc theo SOP v3: việc đã qua hạn phần lớn đã xong */
  if (!window.EH_DEMO_DATA) (function(){
    var e = D.events.filter(function(x){ return x.sample && /workshop|hội thảo/i.test(x.type) && x.start > add(20); }).sort(function(a, b){ return a.start < b.start ? -1 : 1; })[0]; if (!e) return;
    var ids = {}; D.tasks.forEach(function(t){ if (t.eventId === e.id) ids[t.id] = 1; });
    D.tasks = D.tasks.filter(function(t){ return t.eventId !== e.id; }); ["files", "comments", "log"].forEach(function(k){ D[k] = (D[k] || []).filter(function(x){ return !ids[x.taskId]; }); });
    var T = pick9(e, form9Of(e).phases.reduce(function(a, p){ return a.concat(p.tasks); }, []).filter(function(t){ return !t.cond || /ngoài/.test(t.cond); }).map(function(t){ var x = t.pic.split("/")[0].trim(); return { key: t.key, pic: /sales/i.test(x) ? e.Sales : /team/i.test(x) ? "" : x }; }), "giu"), k = 0;
    T.forEach(function(t){ if (!t.parentId) return; var n = t.deliver.split("; ").length, full = Array.apply(null, Array(n)).map(function(z, i){ return "x" + i; }).join(" ");
      if (t.due && t.due < iso(T0)){ if (++k % 7 === 5){ t.status = "Đang làm"; t.got = n > 1 ? "x0" : ""; } else { t.status = "Xong"; t.got = full; t.doneAt = t.due + "T10:00:00"; } } else if (t.startAt && t.startAt <= iso(T0)) t.status = "Đang làm"; });
    e.latePlan = "";
  })();
  window.EH_DEMO = { data: D, api: function(action, p){
    N = [];
    if (action === "ehForm"){
      if (p.op === "src"){ if (!ME.manager) return ok({ ok: false, error: "Chỉ quản lý được đổi nguồn mẫu việc." });
        if (p.url && !/\/d\//.test(p.url)) return ok({ ok: false, error: "Dán link Google Sheet có 3 tab “Master v… - Exhibition / Seminar / Workshop”." }); }
      return ok(Object.assign({}, FORM9, { at: now() }, ME.manager ? {} : { srcUrl: "" })); }
    if (action === "ehFolders") return ok({ root: "https://drive.google.com/drive/folders/demo", online: "https://drive.google.com/drive/folders/demo2", speakers: [{ id: "d1", name: "DR. NGUYEN VAN A (mẫu)" }, { id: "d2", name: "DR. TRAN THI B (mẫu)" }], tpl: { url: "#", name: "MẪU · File kế hoạch sự kiện" } });
    if (action === "ehBoot" && !D.apv){ var e9 = D.events.filter(function(x){ return x.sample || true; })[2] || D.events[0];
      D.apvSteps = [{ who: "Thuong", label: "Thương duyệt" }, { who: "Giang", label: "Giang xác nhận nội dung" }, { who: "Tuyen", label: "Chị Tuyên duyệt cuối" }];
      D.pdCats = ["Dental_Hand Files", "Dental_Rotary Files", "Dental_Composite", "Dental_Bond", "Ophthalmic_Suture", "Ophthalmic_Knife", "Surgical_Skin Stapler"]; D.online = "https://drive.google.com/drive/folders/demo";
      D.rhk = {}; D.rhk[e9.id] = [{ no: "140", name: e9.name, pic: "Thuong", st: "In Progress", n: 6, d: 2 }];
      D.apv = [{ id: "A1", kind: "design", scope: "event", eventId: e9.id, title: "Standee 80x200 (mẫu)", docType: "standee", external: "", by: "Duc Anh", files: [{ name: "standee_v1.pdf", url: "#" }], step: 2, status: "Chờ duyệt", hist: [{ at: "2026-11-17T09:00:00", by: "Duc Anh", act: "Nộp bản nháp" }, { at: "2026-11-17T15:00:00", by: "Thuong", act: "Thương duyệt" }], createdAt: "2026-11-17T09:00:00", updatedAt: "2026-11-17T15:00:00" },
        { id: "A2", kind: "post", scope: "product", product: "Dental_Composite", title: "Bài đăng Composite thẩm mỹ (mẫu)", docType: "post", by: "Minh Trang", files: [{ name: "Link Canva", url: "#" }], step: 4, status: "Đã đăng", postUrl: "https://www.facebook.com/ManiDentalVietnam/posts/1", hist: [], createdAt: "2026-11-15T09:00:00", updatedAt: "2026-11-16T10:00:00" },
        { id: "A3", kind: "post", scope: "event", eventId: e9.id, title: "Bài mở đăng ký (mẫu)", docType: "post", by: "Minh Trang", files: [{ name: "post.png", url: "#" }], step: 1, status: "Trả lại", hist: [{ at: "2026-11-18T08:00:00", by: "Thuong", act: "Trả lại ở bước 1", note: "Đổi ảnh bìa, thêm QR đăng ký" }], createdAt: "2026-11-17T08:00:00", updatedAt: "2026-11-18T08:00:00" }]; }
    if (action === "ehBoot") return ok(Object.assign({}, D, { me: ME }));
    if (action === "ehSync") return ok({ message: "Bản xem trước — không có file kế hoạch thật để đồng bộ." });
    if (action === "ehLink") return ok({ message: "Bản xem trước — dữ liệu file MKT Offline / Digital là dữ liệu mẫu." });
    if (action === "ehSample"){ if (!ME.admin) return ok({ ok: false, error: "Chỉ Admin được nạp / xoá dữ liệu mẫu." });
      var keep = function(L){ return L.filter(function(x){ return !x.sample; }); };
      var ids = D.events.filter(function(e){ return e.sample; }).map(function(e){ return e.id; });
      D.events = keep(D.events); D.tasks = keep(D.tasks); D.files = keep(D.files); D.comments = keep(D.comments); D.meetings = keep(D.meetings || []); D.checkins = keep(D.checkins || []); D.log = D.log.filter(function(l){ return ids.indexOf(l.eventId) < 0; });
      if (p.op === "seed"){ var M = make(); ["events", "tasks", "files", "comments", "meetings", "checkins", "log"].forEach(function(k){ D[k] = (D[k] || []).concat(M[k]); }); Object.assign(D.plan, M.plan); return ok({ seeded: { events: M.events.length, tasks: M.tasks.length } }); }
      return ok({}); }
    if (action === "ehDaily"){ var lim = add(D.cfg.before || 0), per = {};
      D.tasks.forEach(function(t){ var e = by(D.events, "id", t.eventId); if (!e || e.closedAt || /Xong|Bỏ qua/.test(t.status)) return; if (!t.parentId && D.tasks.some(function(x){ return x.parentId === t.id; })) return;
        var X = function(p){ return per[p] = per[p] || { late: 0, soon: 0, wait: 0, block: 0 }; };
        if (t.status === "Chờ duyệt"){ if (e.Owner && e.Owner !== t.pic) X(e.Owner).wait++; return; }
        if (t.status === "Pending"){ if (e.Owner && e.Owner !== t.pic) X(e.Owner).block++; return; }
        if (!t.pic || !t.due || t.due > lim) return; var x = X(t.pic); if (t.due < iso(T0)) x.late++; else x.soon++; });
      return ok({ dry: true, items: Object.keys(per).map(function(k){ var x = per[k]; return { to: k, subject: "[Sự kiện MKT] Việc cần làm " + iso(T0).slice(8) + "/" + iso(T0).slice(5, 7) + ": " + [x.late ? x.late + " quá hạn" : "", x.soon ? x.soon + " sắp đến hạn" : "", x.wait ? x.wait + " chờ bạn duyệt" : "", x.block ? x.block + " Pending" : ""].filter(String).join(" · "), ok: "Xem trước" }; }) }); }
    if (action === "ehUpload" && p.apvId){ var ap9 = (D.apv || []).filter(function(x){ return x.id === p.apvId; })[0]; if (!ap9) return ok({ ok: false, error: "Không thấy yêu cầu" });
      ap9.files.push({ name: p.name, driveId: uid("D"), url: "#" }); ap9.updatedAt = now(); return ok({ apv: ap9 }); }
    if (action === "ehUpload"){
      var e = by(D.events, "id", p.eventId), t = p.taskId ? by(D.tasks, "id", p.taskId) : null;
      if (!canEv(e) && !(t && t.pic === ME.pic) && ["Owner", "Digital", "Design", "Trade", "Sales"].every(function(r){ return e[r] !== ME.pic; })) return ok({ ok: false, error: "Chỉ người trong đội sự kiện được tải tệp lên." });
      var f = { id: uid("F"), eventId: e.id, taskId: t ? t.id : "", kind: /^image\//.test(p.mime) ? "image" : "file", name: p.name, url: "#", mime: p.mime, by: ME.pic, at: now(), sample: e.sample };
      D.files.push(f); log("Tải tệp", e.id, f.taskId, p.name); return ok({ file: f });
    }
    if (action === "ehPartner"){ var pt0 = (D.partners || []).filter(function(x){ return x.token === p.k; })[0]; if (!pt0) return ok({ ok: false, error: "Link không hợp lệ." });
      var ev0 = by(D.events, "id", pt0.eventId), st0 = pStats(ev0), mine0 = st0.byP.filter(function(b){ return b.id === pt0.id; })[0] || {}, R0 = D.reg[ev0.id] || {};
      return ok({ partner: { name: pt0.name, quota: mine0.quota, n: mine0.n }, event: { name: ev0.name, start: ev0.start, end: ev0.end, city: ev0.city, venue: ev0.venue, type: ev0.type }, target: st0.target, reg: st0.reg, conf: st0.conf, pct: st0.pct, paceN: st0.paceN, dleft: st0.dleft, can: ev0.regOn === "Không" ? 0 : 1, days: (R0.f && R0.f.days) || {}, at: R0.at || now(), owner: ev0.Owner, sample: true }); }
    if (action === "ehAnh") return ok({ anh: {} });
    if (action === "ehNotice"){ var tn = by(D.pnotice, "id", p.nid); return tn ? ok({ id: tn.id, subject: tn.subject, to: tn.to, cc: tn.cc, at: tn.sentAt, by: tn.by, body: tn.body || "" }) : ok({ ok: false, error: "Không thấy thư này." }); }
    if (action === "ehRegXem"){ var ex = by(D.events, "id", p.eventId), lx = {}, cx; if (!canEv(ex)) return ok({ ok: false, code: "PERM", error: "Chỉ phụ trách chính của sự kiện hoặc quản lý được làm việc này." }); try { lx = typeof p.loc === "string" ? JSON.parse(p.loc || "{}") : p.loc || {}; } catch(x){} cx = REGX.doc(ex, p.url, lx); return ok({ check: { issue: cx.issue || "", reg: cx.reg, conf: cx.conf, cancel: cx.cancel, cols: cx.cols, file: cx.file, sheet: cx.sheet, loc: cx.loc, ds: cx.ds || [], tong: p.url ? 0 : 1 } }); }
    if (action === "ehGuests"){ var eg = by(D.events, "id", p.eventId), rg = ((D.reg || {})[p.eventId] || {}), kh = (rg.f || {}).kh, HO = ["Nguyễn", "Trần", "Lê", "Phạm", "Vũ", "Đặng", "Bùi"], DM = ["Văn", "Thị", "Minh", "Thu", "Quốc", "Hải"], TN = ["An", "Bình", "Chi", "Dũng", "Giang", "Hà", "Khánh", "Linh", "Mai", "Nam", "Phúc"], NW = ["Nha khoa mẫu Hoa Sen", "Bệnh viện mẫu số 1", "Phòng khám mẫu Ánh Dương", "Nha khoa mẫu Sông Hồng"], RW = [], ig = 0, them = function(nguon, tt, moi, ck){ RW.push([HO[ig % 7] + " " + DM[(ig * 5) % 6] + " " + TN[(ig * 3) % 11], NW[ig % 4], ig % 3 ? "Bác sĩ" : "Sinh viên", nguon === "(không ghi)" ? "" : nguon, tt, "", add(-(ig % 12) - 1), moi, ck]); ig++; };
      if (kh) kh.ng.forEach(function(x){ var q; for (q = 0; q < x[2]; q++) them(x[0], "ok", x[1], 1); for (q = 0; q < x[3]; q++) them(x[0], "cho", x[1], q < x[5] ? 1 : 2); for (q = 0; q < x[4]; q++) them(x[0], "huy", x[1], 2); });
      return ok(eg ? { src: "Tệp đăng ký mẫu", url: eg.regUrl || "", issue: RW.length ? "" : "Sự kiện chưa có danh sách đăng ký.", rows: RW, at: now(), tt: 1, ten: ((rg.f || {}).loc || {}).ten || "" } : { ok: false, error: "Không thấy sự kiện." }); }
    if (action !== "ehSave") return ok({ ok: false, error: "Không rõ lệnh" });
    if (/^kho\./.test(p.op || "")){ var dk = p.data || {}, rk = D.kho.filter(function(r){ return r[0] === dk.id; })[0];
      if (p.op === "kho.scan") return reply({ rep: { them: 0 }, kho: D.kho, ea: D.ea }); if (p.op === "kho.add"){ if (!/\/d\/|^[\w-]{20,}$/.test(dk.url || dk.fileId || "")) return ok({ ok: false, error: "Dán link tệp trên Google Drive." }); rk = [(dk.kind || "sd") + "them" + D.kho.length, dk.kind || "sd", dk.name || "Mẫu mới", dk.grp || "Khác", D.kho[0][4], .4, 0, ""]; D.kho = D.kho.concat([rk]); return reply({ id: rk[0], kho: D.kho }); }
      if (!rk) return ok({ ok: false, error: "Không thấy mẫu này trong kho." }); if ("name" in dk) rk[2] = dk.name; if ("grp" in dk) rk[3] = dk.grp; if ("state" in dk) rk[6] = dk.state === "Ẩn" ? 1 : 0; D.kho = D.kho.slice(); return reply({ id: rk[0], kho: D.kho }); }
    var d = p.data || {}, op = p.op;
    if (/^(partner|rules|reg|notice|dk)\./.test(op)){
      var pe = by(D.events, "id", d.eventId || d.id), pn = d.nid ? by(D.pnotice, "id", d.nid) : null; if (pn) pe = by(D.events, "id", pn.eventId);
      if (!canEv(pe)) return ok({ ok: false, code: "PERM", error: "Chỉ phụ trách chính của sự kiện hoặc quản lý được làm việc này." });
      var evN = function(){ return D.pnotice.filter(function(n){ return n.eventId === pe.id; }); };
      if (op === "partner.save"){ if (d.email && !String(d.email).split(/[,;\s]+/).filter(Boolean).every(function(x){ return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x); })) return ok({ ok: false, error: "Email chưa đúng." });
        var pp = d.pid ? by(D.partners, "id", d.pid) : null; if (!pp){ pp = { id: uid("P"), eventId: pe.id, token: Math.random().toString(16).slice(2, 10) + Math.random().toString(16).slice(2, 10), sample: pe.sample }; D.partners.push(pp); }
        ["name", "kind", "contact", "email", "cc", "quota", "srcKey", "active", "note"].forEach(function(k){ if (k in d) pp[k] = d[k]; }); pp.by = ME.pic; pp.at = now(); log("Thêm / sửa đối tác", pe.id, "", pp.name); return ok({ partner: pp }); }
      if (op === "partner.delete"){ D.partners = D.partners.filter(function(x){ return x.id !== d.pid; }); window.EH_DEMO.data.partners = D.partners; return ok({}); }
      if (op === "rules.save"){ pe.rules = JSON.stringify(d.rules || {}); return ok({ event: pe }); }
      if (op === "dk.save"){ var kd = d.dk || {}, cuD = {}; try { cuD = JSON.parse(pe.dk || "{}"); } catch(x){} var thuD = (kd.goi || []).some(function(g){ return g.p; }) || kd.pc; if (kd.on && thuD && !(kd.ck && kd.ck.stk)) return ok({ ok: false, error: "Sự kiện có thu học phí: cần nhập ngân hàng, chủ tài khoản và số tài khoản nhận tiền." }); if (kd.on && kd.ck && kd.ck.stk && !(kd.ck.ten && kd.ck.chu)) return ok({ ok: false, error: "Cần đủ tên ngân hàng và chủ tài khoản." });
        kd.mo = cuD.mo || (kd.on ? iso(T0) : ""); pe.dk = JSON.stringify(kd); if (kd.on && pe.regOn === "Không") pe.regOn = "Có"; pe.updatedAt = now(); pe.updatedBy = ME.pic; log("Link đăng ký", pe.id, "", kd.on ? "Mở nhận đăng ký" : "Lưu nội dung link đăng ký"); return ok({ event: pe }); }
      if (op === "reg.save"){ if ("regUrl" in d) pe.regUrl = d.regUrl || ""; if ("target" in d) pe.target = +d.target || ""; if ("regOn" in d) pe.regOn = d.regOn || ""; if ("regLoc" in d){ var lm = d.regLoc || {}; pe.regLoc = lm.e || lm.t || lm.d ? JSON.stringify({ e: lm.e || "", t: lm.t || "", d: lm.d || "" }) : ""; }
        pe.updatedAt = now(); pe.updatedBy = ME.pic; log("Tuyển sinh", pe.id, "", ["regOn" in d ? (d.regOn === "Không" ? "Không cần tuyển sinh" : "Có tuyển sinh") : "", "regUrl" in d ? "Nguồn đăng ký" : ""].filter(Boolean).join(" · ")); if (pe.regOn === "Không") D.pnotice.forEach(function(n){ if (n.eventId === pe.id && n.status === "Chờ gửi" && n.ruleId !== "final") n.status = "Bỏ qua"; }); var chk = REGX.ghi(pe); return ok({ event: pe, reg: D.reg[pe.id] || null, check: chk }); }
      if (op === "notice.many"){ var lot = uid("L"), kq = [], stM = pStats(pe), khM = ((D.reg[pe.id] || {}).f || {}).kh, sum = function(k, i){ return khM ? khM.o[k][i] : 0; }, snapM = JSON.stringify({ r: stM.reg, t: stM.target, tt: 1, ck: 1, ok: sum("m", 0) + sum("n", 0) + sum("k", 0) + sum("u", 0), cho: sum("m", 1) + sum("n", 1) + sum("k", 1) + sum("u", 1), m: sum("m", 0) + sum("m", 1), n: sum("n", 0) + sum("n", 1) });
        (d.to || []).forEach(function(x){ var q = x.pid ? by(D.partners, "id", x.pid) : null; if (!q){ q = { id: uid("P"), eventId: pe.id, name: x.name, kind: x.kind || "NPP", contact: x.contact || "", email: x.email, cc: "", quota: "", srcKey: "", token: Math.random().toString(16).slice(2, 18), active: "Có", note: "", by: ME.pic, at: now(), sample: pe.sample }; D.partners.push(q); } else if (x.email) q.email = x.email; var mm = pMail(pe, q, d.ruleId || "prog", d.intro); kq.push({ name: q.name, ok: true, err: "", note: pe.sample ? "Dữ liệu mẫu, không gửi email thật" : "" });
          D.pnotice.push({ id: uid("PN"), key: "", eventId: pe.id, ruleId: d.ruleId || "prog", partnerId: q.id, to: mm.to, cc: mm.cc, subject: mm.subject, mode: "manual", status: "Đã gửi", due: iso(T0), sentAt: now(), by: ME.pic, note: "", sample: pe.sample, lot: lot, snap: snapM, body: mm.text || String(mm.html || "").replace(/<br\s*\/?>|<\/(p|tr|div|li)>/g, "\n").replace(/<[^>]+>/g, "").trim(), co: 1 }); D.pnotice.forEach(function(n){ if (n.eventId === pe.id && n.partnerId === q.id && n.status === "Chờ gửi" && n.ruleId !== "final"){ n.status = "Bỏ qua"; n.sentAt = now(); } }); });
        window.EH_DEMO.data.partners = D.partners; return ok({ sent: kq.length, kq: kq, partners: D.partners.filter(function(x){ return x.eventId === pe.id; }), notices: evN() }); }
      if (op === "notice.preview" || op === "notice.send"){ var ptn = by(D.partners, "id", pn ? pn.partnerId : d.pid) || (d.pt ? Object.assign({ id: "", email: "", cc: "", token: "mau" }, d.pt) : null), m = pMail(pe, ptn, pn ? pn.ruleId : (d.ruleId || "manual"), d.intro);
        if (op === "notice.preview") return ok({ mail: m });
        if (pn){ pn.status = d.self ? "Tự gửi" : "Đã gửi"; pn.sentAt = now(); pn.by = ME.pic; }
        else D.pnotice.push({ id: uid("PN"), key: "", eventId: pe.id, ruleId: d.ruleId || "manual", partnerId: ptn.id, to: m.to, cc: m.cc, subject: m.subject, mode: d.self ? "self" : "manual", status: d.self ? "Tự gửi" : "Đã gửi", due: iso(T0), sentAt: now(), by: ME.pic, note: "", sample: pe.sample });
        return ok({ sent: pe.sample ? "Dữ liệu mẫu — không gửi email thật" : "Đã gửi", notices: evN() }); }
      if (op === "notice.skip"){ pn.status = "Bỏ qua"; pn.sentAt = now(); pn.by = ME.pic; return ok({ notices: evN() }); }
    }
    if (op === "cfg.save"){ if (!ME.manager) return ok({ ok: false, error: "Chỉ quản lý được đổi cài đặt." }); D.cfg = Object.assign({}, D.cfg, d); return ok({ cfg: D.cfg }); }
    if (/^apv\./.test(op)){ D.apv = D.apv || []; var ST9 = [["Thuong", "Thương duyệt"], ["Giang", "Giang xác nhận nội dung"], ["Tuyen", "Chị Tuyên duyệt cuối"]], ax = D.apv.filter(function(x){ return x.id === d.id; })[0];
      if (op === "apv.add"){ ax = { id: uid("A"), kind: d.kind, scope: d.scope, eventId: d.eventId || "", title: d.title, product: d.product || "", docType: d.kind === "post" ? "post" : d.docType, external: d.external ? "x" : "", by: ME.pic, files: d.link ? [{ name: "Link", url: d.link }] : [], step: 1, status: "Chờ duyệt", hist: [{ at: now(), by: ME.pic, act: "Nộp bản nháp", note: d.note || "" }], createdAt: now(), updatedAt: now() }; D.apv.push(ax); return ok({ apv: ax }); }
      if (!ax) return ok({ ok: false, error: "Không thấy yêu cầu duyệt." });
      if (op === "apv.submit") return ok({ apv: ax });
      if (op === "apv.decide"){ var st9 = ST9[ax.step - 1]; if (!st9 || ax.status !== "Chờ duyệt") return ok({ ok: false, error: "Không ở trạng thái chờ duyệt." });
        if (ME.pic !== st9[0] && !ME.admin) return ok({ ok: false, error: "Bước này do " + st9[0] + " duyệt." });
        if (d.act === "return"){ ax.status = "Trả lại"; ax.hist.push({ at: now(), by: ME.pic, act: "Trả lại ở bước " + ax.step, note: d.note }); return ok({ apv: ax }); }
        ax.hist.push({ at: now(), by: ME.pic, act: st9[1], note: d.note || "" }); ax.step++; if (ax.step > 3){ ax.status = ax.kind === "post" ? "Chờ đăng" : "Đã duyệt"; if (ax.kind !== "post") ax.finalUrl = "#"; } return ok({ apv: ax }); }
      if (op === "apv.resubmit"){ ax.step = 1; ax.status = "Chờ duyệt"; ax.hist.push({ at: now(), by: ME.pic, act: "Nộp lại" }); return ok({ apv: ax }); }
      if (op === "apv.post"){ ax.postUrl = d.url; ax.status = "Đã đăng"; ax.hist.push({ at: now(), by: ME.pic, act: "Đã đăng bài", note: d.url }); return ok({ apv: ax }); }
      if (op === "apv.delete"){ D.apv = D.apv.filter(function(x){ return x.id !== d.id; }); return ok({}); } }
    if (op === "event.pick"){ var pe9 = by(D.events, "id", d.eventId); if (!canEv(pe9)) return ok({ ok: false, error: "Chỉ phụ trách chính của sự kiện hoặc quản lý được thêm việc theo mẫu." });
      var out9 = pick9(pe9, d.picks || [], d.late); if (!out9.length) return ok({ ok: false, code: "STALE", error: "Các việc này đã có." });
      log("Thêm việc theo mẫu", pe9.id, "", out9.length + " việc"); return reply({ tasks: out9, event: pe9 }); }
    if (op === "event.add"){ if (!ME.manager) return ok({ ok: false, error: "Chỉ quản lý được tạo sự kiện mới." });
      var ne = Object.assign({}, d, { id: "EV" + d.start.replace(/-/g, "").slice(2) + "-" + uid("").slice(-4), follow: "Có", src: "APP", updatedAt: now(), updatedBy: ME.pic }); delete ne.template; delete ne.notify;
      var nt = d.template === false ? [] : tasksFor(ne, null, false), lp = compress(ne, nt); if (lp) ne.latePlan = String(lp);   /* v2.4: dồn hạn (không Bỏ qua) */
      D.events.push(ne); D.tasks = D.tasks.concat(nt); log("Tạo sự kiện", ne.id, "", ne.name + " · " + nt.length + " việc theo mẫu");
      if (d.notify !== false){ var seen = {}; ["Owner", "Digital", "Design", "Trade", "Sales"].forEach(function(r){ var w = ne[r]; if (w && !seen[w]){ seen[w] = 1; mail(w, "team", ne, null, "Sự kiện mới: " + ne.name); } }); }
      var pl = String(d.place || ""), where = /^dr:/.test(pl) ? "folder báo cáo viên" : /^drnew:/.test(pl) ? "DR. " + pl.slice(6).toUpperCase() : "Event FY68";
      if (pl){ ne.folderUrl = "https://drive.google.com/drive/folders/demo"; ne.planUrl = "https://docs.google.com/spreadsheets/d/demo"; }
      return reply({ event: ne, tasks: nt, dir: pl ? { folder: ne.folderUrl, where: where, plan: ne.planUrl } : null }); }
    if (op === "event.delete"){ var ed = by(D.events, "id", d.id); if (!ME.manager) return ok({ ok: false, error: "Chỉ quản lý được xoá sự kiện." });
      D.events = D.events.filter(function(x){ return x !== ed; }); D.tasks = D.tasks.filter(function(t){ return t.eventId !== d.id; }); D.files = D.files.filter(function(f){ return f.eventId !== d.id; }); return ok({}); }
    if (op === "event.update"){ var ev = by(D.events, "id", d.id); if (!canEv(ev)) return ok({ ok: false, error: "Chỉ quản lý hoặc phụ trách chính của sự kiện được sửa." });
      var old = {}, moved = []; D.roles.forEach(function(r){ old[r] = ev[r] || ""; }); var os = ev.start, oe = ev.end;
      Object.keys(d).forEach(function(k){ if (k !== "id" && k !== "notify") ev[k] = d[k]; });
      D.roles.forEach(function(r){ if (r in d) D.tasks.forEach(function(t){ if (t.eventId === ev.id && t.role === r && t.status !== "Xong" && (t.pic || "") === old[r]){ t.pic = d[r]; moved.push(t); if (t.pic && t.parentId) mail(t.pic, "assign", ev, t, "Bạn được giao việc · " + ev.name); } }); });
      if (ev.start !== os || ev.end !== oe) D.tasks.forEach(function(t){ if (t.eventId !== ev.id || t.dueManual) return; if (t.sOffset){ t.startAt = start9(ev, t.sOffset); if (t.offset !== "") t.due = due9(ev, t.offset, t.unit); if (moved.indexOf(t) < 0) moved.push(t); return; } if (t.offset == null || t.offset === "") return; t.due = t.offset <= 0 ? add(ddiff(iso(T0), ev.start) + t.offset) : add(ddiff(iso(T0), ev.end || ev.start) + Math.ceil(t.offset * 1.4)); if (moved.indexOf(t) < 0) moved.push(t); });
      log("Sửa sự kiện", ev.id, "", Object.keys(d).filter(function(k){ return k !== "id"; }).map(function(k){ return k + " → " + d[k]; }).join(" · ")); return reply({ event: ev, tasks: moved }); }
    if (op === "comment.add"){ var ce = by(D.events, "id", d.eventId), ct = d.taskId ? by(D.tasks, "id", d.taskId) : null;
      var c = { id: uid("C"), eventId: d.eventId, taskId: d.taskId || "", by: ME.pic, at: now(), text: d.text, mentions: PEOPLE.filter(function(n){ return d.text.indexOf("@" + n) >= 0; }).join(", "), sample: ce.sample };
      D.comments.push(c); log("Bình luận", d.eventId, c.taskId, (ct ? ct.title + " · " : "") + d.text.slice(0, 120));
      var sent = {}; c.mentions.split(", ").filter(Boolean).forEach(function(n){ sent[n] = 1; mail(n, "mention", ce, ct, ME.pic + " nhắc đến bạn"); });
      if (ct && ct.pic && !sent[ct.pic]){ sent[ct.pic] = 1; mail(ct.pic, "comment", ce, ct, ME.pic + " bình luận · " + ct.title); }
      if (ce.Owner && !sent[ce.Owner]) mail(ce.Owner, "comment", ce, ct, ME.pic + " bình luận · " + ce.name);
      return reply({ comment: c }); }
    if (op === "note.add" || op === "note.update"){ var ne6 = by(D.events, "id", d.eventId);
      if (!canEv(ne6) && ["Owner", "Digital", "Design", "Trade", "Sales"].every(function(r){ return ne6[r] !== ME.pic; })) return ok({ ok: false, error: "Chỉ người trong đội sự kiện được ghi biên bản họp." });
      var nt6 = op === "note.update" ? by(D.meetings, "id", d.id) : null, old6 = nt6 ? (nt6.content + " " + nt6.actions) : "";
      if (op === "note.update" && !nt6) return ok({ ok: false, error: "Không thấy biên bản." });
      if (!nt6){ nt6 = { id: uid("M"), eventId: d.eventId, by: ME.pic, at: now(), sample: ne6.sample }; D.meetings.push(nt6); }
      ["date", "title", "attendees", "content", "actions"].forEach(function(k){ nt6[k] = d[k] || ""; }); nt6.updatedAt = now(); nt6.updatedBy = ME.pic;
      log(op === "note.add" ? "Thêm biên bản họp" : "Sửa biên bản họp", d.eventId, "", nt6.title);
      PEOPLE.forEach(function(n){ var k = "@" + n; if ((nt6.content + " " + nt6.actions + " " + nt6.attendees).indexOf(k) >= 0 && old6.indexOf(k) < 0) mail(n, "mention", ne6, null, ME.pic + " nhắc đến bạn trong biên bản họp · " + ne6.name); });
      return reply({ note: nt6, tasks: noteTasks(D, ne6, nt6, ME.pic) }); }
    if (op === "task.bulk"){ var eb = by(D.events, "id", d.eventId), okb = canEv(eb), tb = [], er9 = [];   /* v6.0: rà soát nhiều việc 1 lần */
      (d.items || []).forEach(function(x){ var t = by(D.tasks, "id", x.id); if (!t || t.eventId !== d.eventId) return; if (!okb && t.pic !== ME.pic && String(t.pic2 || "").split(" / ").indexOf(ME.pic) < 0){ er9.push(t.title); return; } ["status", "result", "pic", "due"].forEach(function(k){ if (k in x) t[k] = x[k]; }); if (x.status === "Xong") t.doneAt = now(); if ("due" in x) t.dueManual = "x"; t.updatedAt = now(); t.updatedBy = ME.pic; tb.push(t); });
      if (!tb.length) return ok({ ok: false, error: "Không có việc nào được lưu." }); log("Rà soát công việc", d.eventId, "", tb.length + " việc"); return ok({ tasks: tb, skipped: er9 }); }
    if (op === "event.unmerge"){ var um = by(D.events, "id", d.id), f8 = um && um._gop; if (!um || !um.mergedTo) return ok({ ok: false, error: "Bản ghi này chưa được gộp." }); ["tasks", "files", "comments", "meetings"].forEach(function(k){ (D[k] || []).forEach(function(x){ if (f8 && f8.indexOf(x) >= 0) x.eventId = um.id; }); }); um.mergedTo = ""; D.merged = (D.merged || []).filter(function(x){ return x.id !== um.id; }); return ok({ event: um }); }
    if (op === "event.merge"){ if (!ME.manager) return ok({ ok: false, error: "Chỉ quản lý được gộp bản ghi." }); var em9 = by(D.events, "id", d.to), mv = (d.from || []).filter(function(i){ return i !== d.to; }).map(function(i){ return by(D.events, "id", i); }).filter(Boolean); if (!em9 || !mv.length) return ok({ ok: false, error: "Không thấy bản ghi cần gộp." });
      mv.forEach(function(e){ e.mergedTo = em9.id; Object.defineProperty(e, "_gop", { value: [], writable: true, configurable: true }); D.merged = (D.merged || []).concat([{ id: e.id, name: e.name, start: e.start, to: em9.id }]); ["tasks", "files", "comments", "meetings"].forEach(function(k){ (D[k] || []).forEach(function(x){ if (x.eventId === e.id){ x.eventId = em9.id; e._gop.push(x); } }); }); log("Gộp bản ghi", em9.id, "", e.name + " (" + e.id + ")"); }); return ok({ event: em9, events: [em9].concat(mv), tasks: D.tasks.filter(function(t){ return t.eventId === em9.id; }), files: D.files.filter(function(f){ return f.eventId === em9.id; }) }); }
    if (op === "event.close" || op === "event.reopen"){ var ec = by(D.events, "id", d.id); if (!canEv(ec)) return ok({ ok: false, error: "Chỉ quản lý hoặc phụ trách chính của sự kiện được đóng / mở lại sự kiện." });
      var par9 = {}; D.tasks.forEach(function(t){ if (t.parentId) par9[t.parentId] = 1; });
      if (op === "event.reopen"){ var back = D.tasks.filter(function(t){ return t.eventId === ec.id && /^(Bỏ qua|Xong)$/.test(t.status) && /^Đóng sự kiện: /.test(t.note || ""); }); back.forEach(function(t){ t.status = "Chưa làm"; t.doneAt = ""; t.note = String(t.note).split("\n").slice(1).join("\n"); });
        ec.closedAt = ""; ec.closedBy = ""; ec.closeNote = ""; log("Mở lại sự kiện", ec.id, "", ec.name); return ok({ event: ec, tasks: back }); }
      var open9 = D.tasks.filter(function(t){ return t.eventId === ec.id && (t.parentId || !par9[t.id]) && !/Xong|Bỏ qua/.test(t.status); });
      /* như máy chủ ehQua_: sự kiện đã qua ⇒ việc có hạn trước hôm nay ghi Xong, không cần lý do */
      var td9 = window.EH_TODAY || new Date(Date.now() + 252e5).toISOString().slice(0, 10), en9 = String(ec.end || ec.start || "").slice(0, 10), qua9 = open9.filter(function(t){ var u = String(t.updatedAt || "").replace(" ", "T"); return en9 && en9 < td9 && !(t.due && String(t.due).slice(0, 10) >= td9) && !(/^(Đang làm|Pending|Chờ duyệt)$/.test(t.status) && u > "2026-12-25T13:00:00" && u.slice(0, 10) > en9); }); open9 = open9.filter(function(t){ return qua9.indexOf(t) < 0; });
      if (open9.length && !d.note) return ok({ ok: false, code: "OPEN", open: open9.length, error: "Còn " + open9.length + " việc chưa xong — ghi lý do để đóng sự kiện." });
      open9.forEach(function(t){ t.status = "Bỏ qua"; t.note = "Đóng sự kiện: " + d.note + (t.note ? "\n" + t.note : ""); });
      qua9.forEach(function(t){ t.status = "Xong"; t.doneAt = now(); t.note = "Đóng sự kiện: coi như hoàn thành" + (t.note ? "\n" + t.note : ""); });
      ec.closedAt = now(); ec.closedBy = ME.pic; ec.closeNote = d.note || ""; log("Đóng sự kiện", ec.id, "", ec.name); return ok({ event: ec, tasks: open9.concat(qua9) }); }
    if (op === "checkin.save"){ var ek = by(D.events, "id", d.eventId);
      if (!canEv(ek) && ["Owner", "Digital", "Design", "Trade", "Sales"].every(function(r){ return ek[r] !== ME.pic; })) return ok({ ok: false, error: "Chỉ đội sự kiện được cập nhật tình hình tuần." });
      if (!/^(Xanh|Vàng|Đỏ)$/.test(d.rag || "")) return ok({ ok: false, error: "Chọn tình hình: Xanh · Vàng · Đỏ." });
      var w = wk0(iso(T0)), ck = D.checkins.filter(function(c){ return c.eventId === ek.id && c.week === w; })[0], old7 = ck ? { rag: ck.rag, help: ck.help } : {};
      if (!ck){ ck = { id: uid("K"), eventId: ek.id, week: w, sample: ek.sample }; D.checkins.push(ck); }
      ["rag", "done", "block", "help", "next"].forEach(function(k){ ck[k] = d[k] || ""; }); ck.by = ME.pic; ck.at = now();
      if ((ck.rag === "Đỏ" && old7.rag !== "Đỏ") || (ck.help && ck.help !== old7.help)) mail(MGR, "checkin", ek, null, "Cập nhật tuần: " + ek.name);
      log("Cập nhật tuần", ek.id, "", ck.rag + " · " + (ck.done || "").slice(0, 120)); return reply({ checkin: ck }); }
    if (op === "note.delete"){ D.meetings = D.meetings.filter(function(x){ return x.id !== d.id; }); window.EH_DEMO.data.meetings = D.meetings; return ok({}); }
    if (op === "comment.delete"){ D.comments = D.comments.filter(function(x){ return x.id !== d.id; }); return ok({}); }
    if (op === "task.remind"){ var tr = by(D.tasks, "id", d.id), er = by(D.events, "id", tr.eventId); if (!canEv(er)) return ok({ ok: false, error: "Chỉ quản lý hoặc phụ trách chính của sự kiện được gửi nhắc." });
      mail(tr.pic, "remind", er, tr, "Nhắc việc: " + tr.title); log("Nhắc việc", er.id, tr.id, tr.title + " ⇒ " + tr.pic); return reply({ reminded: [tr.pic] }); }
    if (op === "event.remind"){ var em = by(D.events, "id", d.eventId); if (!canEv(em)) return ok({ ok: false, error: "Chỉ quản lý hoặc phụ trách chính của sự kiện được gửi nhắc." });
      var who = {}, lim2 = add(+d.days || 7); D.tasks.forEach(function(t){ if (t.eventId === em.id && t.parentId && t.pic && t.pic !== ME.pic && !/Xong|Bỏ qua/.test(t.status) && t.due && t.due <= lim2 && (!d.pics || d.pics.indexOf(t.pic) >= 0)) who[t.pic] = (who[t.pic] || 0) + 1; });
      Object.keys(who).forEach(function(w){ mail(w, "remind", em, null, "Nhắc việc: " + who[w] + " việc · " + em.name); }); log("Nhắc việc", em.id, "", "Nhắc " + Object.keys(who).join(", ")); return reply({ reminded: Object.keys(who) }); }
    if (op === "task.add"){ var e2 = by(D.events, "id", d.eventId), par = d.parentId ? by(D.tasks, "id", d.parentId) : null;
      if (!canEv(e2) && !(par && par.pic === ME.pic)) return ok({ ok: false, error: "Chỉ quản lý, phụ trách chính hoặc người phụ trách hạng mục được thêm việc." });
      var nt2 = Object.assign({}, d, { id: uid("T"), status: "Chưa làm", createdBy: ME.pic, sample: e2.sample }); delete nt2.notify; D.tasks.push(nt2); log("Thêm việc", nt2.eventId, nt2.id, nt2.title + (nt2.pic ? " · giao " + nt2.pic : ""));
      if (nt2.pic && d.notify !== false) mail(nt2.pic, "assign", e2, nt2, "Việc mới: " + nt2.title);
      return reply({ task: nt2 }); }
    var tk = by(D.tasks, "id", d.id); if (!tk && op !== "link.add" && op !== "file.delete") return ok({ ok: false, error: "Không thấy việc." });
    if (op === "task.delete"){ if (!canEv(by(D.events, "id", tk.eventId))) return ok({ ok: false, error: "Chỉ quản lý hoặc phụ trách chính được xoá việc." });
      D.tasks = D.tasks.filter(function(t){ return t.id !== tk.id && t.parentId !== tk.id; }); window.EH_DEMO.data.tasks = D.tasks; log("Xoá việc", tk.eventId, tk.id, tk.title); return ok({}); }
    if (op === "task.update"){ var e3 = by(D.events, "id", tk.eventId), boss = canEv(e3), st0 = tk.status;
      if (!boss && tk.pic !== ME.pic && String(tk.pic2 || "").split(" / ").indexOf(ME.pic) < 0) return ok({ ok: false, error: "Bạn không phụ trách việc này." });
      if (!boss && ["title", "pic", "due", "proof", "priority", "milestone"].some(function(k){ return k in d && d[k] !== tk[k]; })) return ok({ ok: false, error: "Chỉ phụ trách chính hoặc quản lý được đổi người, hạn, yêu cầu nộp." });
      if (d.status === "Pending" && !(d.block || tk.block)) return ok({ ok: false, code: "BLOCK", error: "Ghi rõ lý do Pending (cần ai hỗ trợ) để Owner biết." });
      if (d.status === "Xong" && tk.proof && !String(("result" in d ? d.result : tk.result) || "").trim() && !(tk.deliver && String("got" in d ? d.got : tk.got || "").split(" ").filter(Boolean).length >= tk.deliver.split(";").length) && !D.files.some(function(f){ return f.taskId === tk.id && (tk.proof !== "image" || f.kind === "image"); }))   /* v2.7: kết quả bằng chữ cũng đủ */
        return ok({ ok: false, code: "PROOF", error: (tk.proof === "link" ? "Dán link" : "Tải file") + " hoặc ghi kết quả bằng chữ trước khi chuyển Xong." });
      var picCh = "pic" in d && d.pic !== tk.pic;
      Object.keys(d).forEach(function(k){ if (k !== "id" && k !== "notify" && k !== "reason") tk[k] = d[k]; }); if (d.status === "Xong") tk.doneAt = now(); if ("due" in d) tk.dueManual = "x"; tk.updatedAt = now(); tk.updatedBy = ME.pic;
      if (tk.status !== "Pending") tk.block = "";
      if (d.status === "Pending" && st0 !== "Pending") mail(e3.Owner, "block", e3, tk, "Lý do Pending: " + tk.title);
      if (picCh && tk.pic && d.notify !== false) mail(tk.pic, "assign", e3, tk, "Việc mới: " + tk.title);
      if (d.status === "Chờ duyệt" && st0 !== "Chờ duyệt") mail(e3.Owner, "review", e3, tk, "Chờ duyệt: " + tk.title);
      if (st0 === "Chờ duyệt" && /Đang làm|Chưa làm/.test(d.status || "")) mail(tk.pic, "return", e3, tk, "Cần chỉnh sửa: " + tk.title);
      log("Cập nhật việc", tk.eventId, tk.id, tk.title + " · " + Object.keys(d).filter(function(k){ return k !== "id" && k !== "notify"; }).map(function(k){ return k + " → " + d[k]; }).join(" · ")); return reply({ task: tk }); }
    if (op === "link.add"){ var f2 = { id: uid("F"), eventId: d.eventId, taskId: d.taskId || "", kind: "link", name: d.name ? d.name : /facebook/i.test(d.url) ? "Bài đăng Facebook" : d.url.replace(/^https?:\/\/(www\.)?/, "").split("/")[0], url: d.url, by: ME.pic, at: now() };
      D.files.push(f2); log("Thêm link", d.eventId, f2.taskId, f2.url); return ok({ file: f2 }); }
    if (op === "file.delete"){ D.files = D.files.filter(function(f){ return f.id !== d.id; }); window.EH_DEMO.data.files = D.files; return ok({}); }
    return ok({ ok: false, error: "op không hợp lệ" });
  } };
})();
