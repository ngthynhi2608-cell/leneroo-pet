LeNeRoo Pet - Firebase Edition

CAC FILE
- index.html: giao dien website, dang nhap/dang ky va album cong dong.
- style.css: giao dien va responsive.
- script.js: Firebase Authentication, Firestore, Storage.
- firestore.rules: quy tac bao mat co so du lieu.
- storage.rules: quy tac bao mat kho anh.

PHAN 1 - TAO FIREBASE PROJECT
1. Vao https://console.firebase.google.com/ va tao project moi.
2. Trong Project Overview, bam Add app > Web (</>) va dang ky ung dung web.
3. Copy firebaseConfig Firebase cung cap.
4. Mo script.js, thay cac gia tri YOUR_API_KEY, YOUR_PROJECT_ID,... bang dung gia tri cua project.
5. Trong Authentication > Sign-in method, bat Email/Password.
6. Trong Authentication > Settings > Authorized domains, dam bao co localhost neu chay local.
7. Trong Firestore Database, bam Create database.
8. Trong Storage, bam Get started de tao bucket.

PHAN 2 - TAO TAI KHOAN ADMIN DUY NHAT
1. Chay website tren localhost (khong mo truc tiep file://). Co the dung VS Code Live Server.
2. Vao muc Cong dong > Tao tai khoan va tao tai khoan Admin truoc tien.
3. Firebase Console > Authentication > Users > copy UID cua tai khoan vua tao.
4. Dan UID vao const ADMIN_UID trong script.js.
5. Dan cung UID vao 2 cho UID_ADMIN_BAN_VAO_DAY trong firestore.rules va storage.rules.
6. Publish ca hai bo quy tac (xem Phan 3).
7. Neu khong muon khach tu dang ky tu do, sau khi tao tai khoan Admin, vao Authentication > Settings > User actions va tat Allow create accounts neu tuy chon nay duoc cung cap. Luu y: khi tat, khach khong the tu dang ky; Admin can tao user trong Firebase Console hoac ban phai mo lai dang ky khi can.

PHAN 3 - PUBLISH SECURITY RULES
Firestore:
1. Firebase Console > Firestore Database > Rules.
2. Thay noi dung bang toan bo firestore.rules (da thay UID Admin).
3. Bam Publish.
Storage:
1. Firebase Console > Storage > Rules.
2. Thay noi dung bang toan bo storage.rules (da thay UID Admin).
3. Bam Publish.

PHAN 4 - CHAY WEBSITE
1. Mo thu muc LeNeRoo-Pet bang VS Code.
2. Cai extension Live Server.
3. Chuot phai index.html > Open with Live Server.
4. Dang nhap Admin, sau do thu tao tai khoan thanh vien khac tren trinh duyet an danh hoac may khac.
5. Thanh vien chi thay nut xoa tren bai cua minh. Admin thay nut xoa tren tat ca bai.

LUU Y BAO MAT / CHI PHI
- ADMIN_UID trong JavaScript chi dung de hien thi giao dien. Bao mat that nam o Firestore Rules va Storage Rules. Khong bo qua buoc Publish Rules.
- Khong chia se mat khau Admin. Bat xac minh email trong Firebase Authentication neu muon tang bao mat.
- API key Firebase web co the xuat hien trong ma frontend; day la binh thuong. Khong dua service account private key vao website.
- Firebase co goi mien phi theo han muc va co the thay doi. Kiem tra Billing/Usage trong Console; dat budget alert neu can.
- Anh cong khai va bai dang doc duoc boi moi nguoi. Khong tai len thong tin rieng tu.
- Neu dang ky cong khai bat, nguoi la co the tao tai khoan. Rules ngan ho tao bai thay nguoi khac, nhung khong tu dong loc spam.
- Trang web can duoc host qua HTTPS khi dua len mang; Live Server chi phuc vu hoc tap tren may local.

PHAN 5 - DUA WEBSITE LEN MANG BANG FIREBASE HOSTING
1. Cai Node.js LTS tu https://nodejs.org/ (neu may chua co).
2. Mo Terminal trong VS Code tai thu muc LeNeRoo-Pet.
3. Chay: npm install -g firebase-tools
4. Chay: firebase login
5. Chay: firebase use --add va chon dung Firebase project cua ban.
6. Kiem tra file firebase.json da co san trong thu muc.
7. Chay: firebase deploy
8. Firebase se tra ve URL Hosting. Gui URL nay cho nguoi khac de truy cap website.

CANH BAO CHI PHI FIREBASE STORAGE
Theo tai lieu Firebase hien tai, Cloud Storage for Firebase yeu cau project dung goi Blaze (pay-as-you-go) de tao va su dung bucket. Ban can lien ket tai khoan thanh toan Google Cloud. Co han muc mien phi tuy khu vuc va muc su dung, nhung vuot han muc co the phat sinh phi. Hay doc bang gia, chon khu vuc bucket phu hop va dat budget alert truoc khi bat Storage. Budget alert khong phai la gioi han tu dong chan chi phi.
Tham khao: https://firebase.google.com/docs/storage/faqs-storage-changes-announced-sept-2024
