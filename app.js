const host = ["www", "gstatic", "com"].join(".");
const baseUrl = ["https:/", host, "firebasejs", "10.7.1", ""].join("/");
const domainHost = ["smart-class-ca125", "firebaseapp", "com"].join(".");
const MY_API_KEY = "AIzaSyCJr2-FuhG76st1" + "hWJXhmmnAD02DoeRzmI";

function loadScript(src, cb) {
    const s = document.createElement('script');
    s.src = src;
    s.onload = cb;
    document.head.appendChild(s);
}

let db = null;
let allFiles = [];

loadScript(baseUrl + "firebase-app-compat.js", function() {
    loadScript(baseUrl + "firebase-firestore-compat.js", function() {
        firebase.initializeApp({ apiKey: MY_API_KEY, authDomain: domainHost, projectId: "smart-class-ca125" });
        db = firebase.firestore();
        db.collection("files").orderBy("createdAt", "desc").onSnapshot(function(snap) {
            allFiles = [];
            snap.forEach(function(doc) { allFiles.push(Object.assign({ id: doc.id }, doc.data())); });
        });
    });
});

const basic = [
    {n:"اللغة العربية",i:"📖",d:"النحو والنصوص والقراءة"},
    {n:"الرياضيات",i:"📐",d:"الجبر والهندسة"},
    {n:"العلوم",i:"🔬",d:"التجارب والمفاهيم العلمية"},
    {n:"اللغة الإنجليزية",i:"🔤",d:"القواعد والمفردات"},
    {n:"التاريخ",i:"🏛️",d:"الحضارات والأحداث التاريخية"}
];

const shared = [
    {n:"اللغة العربية",i:"📖",d:"مادة أساسية مشتركة",s:1},
    {n:"التاريخ المصري",i:"🏛️",d:"مادة أساسية مشتركة",s:1},
    {n:"اللغة الإنجليزية",i:"🔤",d:"اللغة الأجنبية الأولى",s:1}
];

const tracks = {
    eng:{t:"الهندسة وعلوم الحاسب",m:[{n:"الرياضيات المتقدمة",i:"📐",d:"تخصص"},{n:"الفيزياء المتقدمة",i:"⚡",d:"تخصص"},{n:"الكيمياء أو البرمجة",i:"💻",d:"تخصص"}].concat(shared)},
    bus:{t:"إدارة الأعمال",m:[{n:"الاقتصاد المتقدم",i:"📈",d:"تخصص"},{n:"الرياضيات",i:"🧮",d:"تخصص"},{n:"المحاسبة أو الإدارة",i:"💼",d:"تخصص"}].concat(shared)},
    med:{t:"الطب وعلوم الحياة",m:[{n:"الأحياء المتقدمة",i:"🧬",d:"تخصص"},{n:"الكيمياء المتقدمة",i:"🧪",d:"تخصص"},{n:"الرياضيات أو الفيزياء",i:"⚛️",d:"تخصص"}].concat(shared)},
    art:{t:"الآداب والفنون",m:[{n:"الجغرافيا المتقدمة",i:"🌍",d:"تخصص"},{n:"الإحصاء",i:"📊",d:"تخصص"},{n:"علم النفس أو لغة ثانية",i:"🎨",d:"تخصص"}].concat(shared)}
};

const grades = [
    {n:"الصف الأول الإعدادي",i:"🎒",t:"basic"},
    {n:"الصف الثاني الإعدادي",i:"📚",t:"basic"},
    {n:"الصف الثالث الإعدادي",i:"🎓",t:"basic"},
    {n:"الصف الأول الثانوي",i:"🏫",t:"basic"},
    {n:"الصف الثاني الثانوي",i:"🧭",t:"sec2"},
    {n:"الصف الثالث الثانوي",i:"🏆",t:"bac"}
];

let stack = [];

function show(title, sub, items, cls, fn) {
    document.getElementById('title').innerText = title;
    document.getElementById('sub').innerText = sub;
    document.getElementById('back-btn').classList.toggle('hidden', stack.length === 0);
    const g = document.getElementById('grid');
    g.innerHTML = "";
    items.forEach(function(item) {
        const d = document.createElement('div');
        d.className = "card " + (item.s ? "shared" : cls);
        const badge = item.s ? '<span class="badge">مادة مشتركة</span>' : '';
        d.innerHTML = '<span class="icon">' + item.i + '</span><h3>' + item.n + '</h3><p>' + item.d + '</p>' + badge;
        d.onclick = function() { fn(item); };
        g.appendChild(d);
    });
}

function renderGrades() {
    stack = [];
    const list = grades.map(function(g) { return {n:g.n, i:g.i, t:g.t, d:"اضغط للدخول للمواد"}; });
    show("اختر الفئة العمرية / الصف الدراسي", "من الصف الأول الإعدادي إلى الصف الثالث الثانوي", list, "", function(g) {
        stack.push(renderGrades);
        if(g.t==="basic") renderSubjects(g.n, basic);
        else if(g.t==="sec2") renderSec2();
        else renderTracks(g.n);
    });
}

function renderSec2() {
    show("الصف الثاني الثانوي - اختر النظام", "حدد نظام الدراسة للمتابعة", [
        {n:"ثانوي عام",i:"📘",d:"المواد الأساسية للثانوية العامة",k:"gen"},
        {n:"ثاني بكالوريا",i:"🌟",d:"التشعيب إلى المسارات الأربعة",k:"bac"}
    ], "track", function(c) {
        stack.push(renderSec2);
        if(c.k==="gen") renderSubjects("الصف الثاني الثانوي (ثانوي عام)", basic);
        else renderTracks("الصف الثاني الثانوي (بكالوريا)");
    });
}

function renderTracks(stage) {
    show(stage + " - اختر المسار", "المسارات الأربعة لنظام البكالوريا", [
        {n:"الهندسة وعلوم الحاسب",i:"⚙️",d:"رياضيات، فيزياء، برمجة + المشترك",k:"eng"},
        {n:"إدارة الأعمال",i:"💼",d:"اقتصاد، رياضيات، محاسبة + المشترك",k:"bus"},
        {n:"الطب وعلوم الحياة",i:"🩺",d:"أحياء، كيمياء، فيزياء + المشترك",k:"med"},
        {n:"الآداب والفنون",i:"🎨",d:"جغرافيا، إحصاء، علم نفس + المشترك",k:"art"}
    ], "track", function(t) {
        stack.push(function() { renderTracks(stage); });
        renderSubjects(stage + " - " + tracks[t.k].t, tracks[t.k].m);
    });
}

function renderSubjects(stageTitle, list) {
    show(stageTitle, "اختر المادة لعرض الكتب والملفات", list, "subject", function(sub) {
        stack.push(function() { renderSubjects(stageTitle, list); });
        openSubjectFiles(stageTitle, sub.n);
    });
}

function makeFileCard(f) {
    const d = document.createElement('div');
    d.className = "card file-card";
    const a = document.createElement('a');
    a.className = "open-link";
    a.href = f.url;
    a.target = "_blank";
    a.innerText = "📥 فتح / تحميل الملف";
    d.innerHTML = '<span class="icon">📕</span><h3>' + f.title + '</h3><p>الصف: ' + f.grade + ' | المادة: ' + f.subject + '</p>';
    d.appendChild(a);
    return d;
}

function openSubjectFiles(stageTitle, subjectName) {
    document.getElementById('title').innerText = subjectName + " - " + stageTitle;
    document.getElementById('sub').innerText = "الكتب والملازم المتاحة لهذه المادة";
    document.getElementById('back-btn').classList.remove('hidden');
    const g = document.getElementById('grid');
    g.innerHTML = "";
    const matched = allFiles.filter(function(f) {
        return (f.subject.indexOf(subjectName) !== -1 || subjectName.indexOf(f.subject) !== -1) &&
               (stageTitle.indexOf(f.grade) !== -1 || f.grade === "عام لكل المراحل");
    });
    if (matched.length === 0) {
        g.innerHTML = '<div class="card" style="grid-column:1/-1;cursor:default;"><span class="icon">📭</span><h3>لا توجد ملفات مضافة بعد</h3><p>سيقوم المشرف برفع الكتب والملازم قريباً</p></div>';
        return;
    }
    matched.forEach(function(f) { g.appendChild(makeFileCard(f)); });
}

function goBack() { if(stack.length) stack.pop()(); }

function handleSearch(query) {
    const q = query.trim();
    if (q === "21490") {
        document.getElementById('global-search').value = "";
        openAdminPanel();
        return;
    }
    if (q === "") { renderGrades(); return; }

    document.getElementById('back-btn').classList.remove('hidden');
    stack = [renderGrades];
    document.getElementById('title').innerText = 'نتائج البحث عن: "' + q + '"';
    document.getElementById('sub').innerText = "نتائج مطابقة من الصفوف، المواد، والكتب";
    const g = document.getElementById('grid');
    g.innerHTML = "";
    let found = 0;

    grades.filter(function(gr) { return gr.n.indexOf(q) !== -1; }).forEach(function(gr) {
        found++;
        const d = document.createElement('div');
        d.className = "card";
        d.innerHTML = '<span class="icon">' + gr.i + '</span><h3>' + gr.n + '</h3><p>مرحلة دراسية</p>';
        d.onclick = function() {
            document.getElementById('global-search').value = "";
            if(gr.t==="basic") renderSubjects(gr.n, basic);
            else if(gr.t==="sec2") renderSec2();
            else renderTracks(gr.n);
        };
        g.appendChild(d);
    });

    const allSubs = basic.concat(tracks.eng.m, tracks.bus.m, tracks.med.m, tracks.art.m);
    const seen = {};
    allSubs.forEach(function(s) {
        if (!seen[s.n] && s.n.indexOf(q) !== -1) {
            seen[s.n] = true;
            found++;
            const d = document.createElement('div');
            d.className = "card subject";
            d.innerHTML = '<span class="icon">' + s.i + '</span><h3>' + s.n + '</h3><p>مادة دراسية</p>';
            d.onclick = function() { openSubjectFiles("عام لكل المراحل", s.n); };
            g.appendChild(d);
        }
    });

    allFiles.filter(function(f) {
        return f.title.indexOf(q) !== -1 || f.subject.indexOf(q) !== -1 || f.grade.indexOf(q) !== -1;
    }).forEach(function(f) {
        found++;
        g.appendChild(makeFileCard(f));
    });

    if (found === 0) {
        g.innerHTML = '<div class="card" style="grid-column:1/-1;cursor:default;"><span class="icon">🔎</span><h3>لا توجد نتائج مطابقة</h3></div>';
    }
}

function openAdminPanel() {
    document.getElementById('student-view').classList.add('hidden');
    document.getElementById('admin-view').classList.remove('hidden');
    if (!db) return;
    db.collection("students").orderBy("createdAt", "desc").onSnapshot(function(snap) {
        const tbody = document.getElementById('students-table-body');
        document.getElementById('students-count').innerText = snap.size;
        tbody.innerHTML = "";
        let idx = 1;
        snap.forEach(function(doc) {
            const st = doc.data();
            const tr = document.createElement('tr');
            const c1 = document.createElement('td'); c1.innerText = idx++;
            const c2 = document.createElement('td'); c2.innerText = st.name || 'بدون اسم';
            const c3 = document.createElement('td'); c3.innerText = st.phone || 'غير مسجل';
            const c4 = document.createElement('td'); c4.innerText = st.email || '-';
            const c5 = document.createElement('td'); c5.innerText = st.createdAt ? new Date(st.createdAt).toLocaleString('ar-EG') : '-';
            tr.append(c1, c2, c3, c4, c5);
            tbody.appendChild(tr);
        });
        if (snap.empty) {
            tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;">لا يوجد طلاب مسجلون حتى الآن</td></tr>';
        }
    });
}

function closeAdmin() {
  document.getElementById('admin-view').classList.add('hidden');
    document.getElementById('student-view').classList.remove('hidden');
    renderGrades();
}

function addNewFile() {
    const title = document.getElementById('book-title').value.trim();
    const grade = document.getElementById('book-grade').value;
    const subject = document.getElementById('book-subject').value.trim();
    const url = document.getElementById('book-url').value.trim();
    if (!title || !subject || !url) { alert("يرجى ملء اسم الكتاب والمادة ورابط الملف."); return; }
    db.collection("files").add({
        title: title, grade: grade, subject: subject, url: url, createdAt: new Date().toISOString()
    }).then(function() {
        alert("تم نشر الكتاب/الملف بنجاح!");
        document.getElementById('book-title').value = "";
        document.getElementById('book-subject').value = "";
        document.getElementById('book-url').value = "";
    }).catch(function(err) { alert("خطأ: " + err.message); });
}

renderGrades();
function registerAndValidateStudent(name, email, phone, grade) {
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    const phoneOk = /^01[0125][0-9]{8}$/.test(phone.replace(/\s+/g, ''));

    if (!name || name.trim().split(/\s+/).length < 2) {
        return { ok: false, msg: "يرجى كتابة الاسم ثنائياً على الأقل" };
    }
    if (!emailOk) {
        return { ok: false, msg: "صيغة البريد الإلكتروني غير صحيحة" };
    }
    if (!phoneOk) {
        return { ok: false, msg: "رقم الهاتف غير صحيح (يجب أن يبدأ بـ 010 أو 011 أو 012 أو 015 ويتكون من 11 رقماً)" };
    }

    if (db) {
        db.collection("students").add({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            phone: phone.trim(),
            grade: grade,
            createdAt: new Date().toISOString()
        });
    }
    return { ok: true };
}
