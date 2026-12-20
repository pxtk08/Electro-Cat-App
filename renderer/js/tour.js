/* tour.js - cửa sổ chào mừng lần đầu + hướng dẫn cài đặt tương tác trực tiếp (spotlight).
   Nạp SAU app.js (xem index.html) nên dùng được UI / S / UNI / SETUP / SYNC / $ / lsGet / lsSet / toast.
   Tự tạo toàn bộ DOM của nó, không chặn thao tác thật của người dùng. */
(() => {
if (typeof document === "undefined" || typeof UI === "undefined" || typeof $ !== "function") return;

/* ---------- chữ cho 6 ngôn ngữ ---------- */
const STR = {
vi:{title:"Chào mừng đến với Electro Cat",sub:"Lần đầu mở app hả? Để mình dẫn nhanh qua vài bước nối thư mục uni, tải dữ liệu và dùng file waypoint nhé - mất tầm một phút thôi.",
 go:"Bắt đầu hướng dẫn",later:"Thôi, để sau",got:"Hiểu rồi",next:"Tiếp tục",prev:"Quay lại",done:"Xong rồi",skip:"Bỏ qua",of:"Bước {a}/{b}",
 note:"Cần xem lại hướng dẫn lúc nào cứ bấm nút ? ở góc dưới nhé.",reopen:"Hướng dẫn sử dụng",endT:"Xong hết hướng dẫn rồi, giờ dùng thoải mái nhé. Cần xem lại cứ bấm ? góc dưới.",
 p1:"Chọn ngôn ngữ bạn dùng",p2:"Electro Cat giữ file waypoint riêng theo từng thứ tiếng. Chọn tiếng bạn đang chơi: giao diện, phần hướng dẫn và mọi file app tự tải sau này đều theo ngôn ngữ đó.",p3:"Đang dùng",p4:"Giữ nguyên",p5:"Bấm vào một ô: mọi thứ đổi sang tiếng đó ngay, rồi tab chào mừng mở tiếp.",
 g1h:"Bắt đầu từ nút bánh răng",g1d:"Chỉ cho app chỗ lưu thư mục uni của launcher. Nối xong thì nút Dùng mới chép file waypoint vào game được.",
 g1w:"Bấm vào nút bánh răng đang sáng để mở cài đặt.",g1scan:"Đang tìm thư mục uni trên máy…",
 g1auto:"App đã tự động tìm thấy thư mục, hãy bấm Xong để qua bước tiếp theo.",
 g1ready:"App đã tự động tìm thấy thư mục, hãy bấm Xong để qua bước tiếp theo.",
 g1multi:"Máy có mấy thư mục uni. Chọn đúng cái bạn đang chạy rồi bấm Xong để qua bước tiếp theo.",
 g1none:"App chưa tự tìm thấy thư mục uni. Bấm \"Chọn thư mục khác…\" rồi trỏ tới thư mục uni trong launcher của bạn.",
 g1picked:"Đã chọn thư mục, hãy bấm Xong để qua bước tiếp theo.",
 s1h:"Kho tải dữ liệu",s1d:"Tất cả các file cần thiết đều có ở đây, mình sẽ hướng dẫn sơ cách tải.",
 s1w:"Bấm vào nút tải dữ liệu đang sáng để mở kho.",
 s2langH:"Chọn ngôn ngữ trước nhé",s2langD:"Mỗi ngôn ngữ có bộ file riêng nên nhớ chọn đúng tiếng bạn đang chơi ở đây trước khi tải.",
 s2aH:"Tải trọn bộ một lần",s2aD:"Muốn lấy đủ toàn bộ các vùng theo ngôn ngữ đã chọn thì bấm Tải tất cả ngay trên thẻ này. App tự tải, tự giải nén rồi xếp gọn vào từng vùng luôn.",
 s2aDG:"Muốn lấy đủ trọn bộ GachaTool thì bấm Tải tất cả ngay trên thẻ này. App tự tải và xếp sẵn vào từng vùng luôn.",
 s2aDone:"Toàn bộ file trên máy đã là bản mới nhất rồi. Khi nào kho có cập nhật mới, nút tải sẽ hiện lại ngay trên thẻ này.",
 s2gridH:"Hoặc chọn trong danh sách vùng bên dưới",s2gridD:"Nếu không muốn tải trọn bộ một lúc, toàn bộ các vùng bản đồ đều nằm hết bên dưới để bạn tự chọn lấy những vùng mình cần.",
 s2bH:"Tải lẻ theo từng vùng",s2bD:"Muốn tải riêng vùng nào thì bấm vào ô tick đang sáng ở góc trái để chọn nguyên vùng, hoặc bấm vào tên vùng để chọn từng file lẻ bên trong.",
 s2bDG:"Muốn tải riêng vùng nào thì bấm chọn trực tiếp ô tick trên thẻ vùng rồi tải ở thanh dưới cùng.",
 s2chkH:"Kiểm tra cập nhật",s2chkD:"Khi nào có bản đồ mới hoặc muốn quét lại kho file, bấm nút này để app tự kiểm tra.",
 s2next:"Sang bước 3",s2free:"Bạn cứ thoải mái tải về những file bạn cần nhé, tôi khuyên nên tải trọn bộ {lang} về, sau này có gì dùng sẽ tiện hơn.",s2dlWait:"Đang tải dữ liệu, xong là mình sang bước tiếp theo nhé.",s2dlDone:"Tải xong rồi, bấm nút × góc phải để ra màn hình chính nhé.",
 s2errH:"Chưa lấy được danh sách",s2errD:"Kho dữ liệu đang không phản hồi (có thể do mất mạng). Kiểm tra lại kết nối rồi bấm Kiểm tra cập nhật để thử lại.",
 sbH:"Cột vùng đất bên trái",sbD:"Các vùng bản đồ nằm hết ở cột này, kéo xuống dưới có thêm File Không Chính Thức để giữ file bạn tự thêm. Mỗi vùng có màu và danh sách riêng, đổi nhanh bằng chuột hoặc phím ↑ ↓.",
 sbGo:"Thử bấm xem",
 m1h:"Lọc nhanh theo loại file",m1d:"Các tab trên này chia sẵn theo từng loại như File tổng, File chia lẻ, Điểm tele hay Thần đồng. Bấm chọn hoặc dùng phím ← → để đổi nhanh.",
 m1hG:"Lọc theo bản, khu và loại",m1dG:"Mấy hàng trên này lọc theo bản cập nhật, khu vực và loại file. Bấm chọn mục nào là danh sách bên dưới đổi theo ngay.",
 m1dU:"Chỗ này để lọc mấy file bạn tự thêm theo từng nhóm.",
 m2h:"Tìm và sắp xếp",m2d:"Gõ tên vào đây để lọc nhanh danh sách, bấm phím / là nhảy thẳng vào ô tìm. Ô bên cạnh dùng để đổi kiểu sắp xếp.",
 m3h:"Mỗi dòng là một file waypoint",m3dRd:"Bên trái hiện tên file và tổng số điểm dịch chuyển bên trong. Bên phải có nút README xem lưu ý, nút Dùng để nạp vào game, cùng mấy nút nhỏ để ghim sao, đổi tên hoặc xóa.",
 m3d:"Bên trái hiện tên file và tổng số điểm dịch chuyển bên trong. Bên phải có nút Dùng để nạp vào game, cùng mấy nút nhỏ để ghim sao, đổi tên hoặc xóa.",
 m3eH:"Danh sách file nằm ở đây",m3eD:"Khi tải dữ liệu về (hoặc kéo thả file .zip / .json thẳng vào đây), các file sẽ hiện thành từng dòng để bạn xem README và bấm Dùng nạp vào game.",
 mRdH:"Nhớ đọc README trước khi dùng",mRdD:"Đừng bỏ qua nút này nhé. Bấm README để đọc trước lưu ý của người làm file (điều kiện nhiệm vụ, điểm bắt đầu hay lưu ý tránh lỗi). Bạn có thể mở xem thử rồi đóng lại để đi tiếp.",
 u1H:"Thử bấm nút Dùng nhé",u1D:"Nhìn góc File Explorer thư mục uni bên dưới kìa. Giờ bấm thử nút Dùng đang sáng để xem app tự dán file waypoints.json vào đó nhé.",
 u1DNoRd:"Trước khi chạy file nào nhớ đọc README nếu có nhé. Nhìn góc File Explorer bên dưới rồi bấm thử nút Dùng đang sáng để xem app tự dán file vào thư mục uni.",
 u1W:"Bấm vào nút Dùng đang sáng để nạp file vào thư mục uni.",
 u2H:"Thử bấm thêm một nút Dùng khác",u2D:"Nhìn góc File Explorer bên dưới: file waypoints.json vừa xuất hiện trong thư mục uni rồi đó. Giờ bấm thử nút Dùng ở dòng này để xem dung lượng và giờ sửa của file tự đổi theo nhé.",
 u2W:"Bấm vào nút Dùng đang sáng rồi nhìn dung lượng và giờ sửa của waypoints.json đổi theo nhé.",
 uDoneH:"Thử bấm thoải mái nhé",uDoneD:"Mỗi lần bấm Dùng là app tự thay waypoints.json trong thư mục uni và cất bản cũ vào _electrocat_backup. Cứ bấm thử thoải mái các nút Dùng xem góc Explorer đổi theo, xong thì bấm Sang bước 5 nhé.",
 uDone1D:"Nhìn góc File Explorer bên dưới là thấy waypoints.json đã nằm sẵn trong thư mục uni rồi đó. Cứ bấm thử tiếp nút Dùng nếu thích, xong thì bấm Sang bước 5 nhé.",
 u4next:"Sang bước 5",
 dpWebHero:"Tàng Thư File Tele Của ",dpWebSub:"File tele cho tool Unicore, Antiaddict và Waku (Genshin) trên server Electro Cat. Toàn bộ file do pxtk.08 làm, tải miễn phí tại đây.",dpWebGo:"Vào kho file",dpWebFiles:"Kho File",dpWebGuide:"Hướng dẫn",dpWebDl:"Tải",dpWebDlDone:"Đã tải xong",dpWebStat:"Hiện có 693 file ở 16 mục, cập nhật gần nhất 15/12/2026.",dpWebAll:"Tất cả các mục →",dpWebFSub:"File tele dùng cho tool Unicore, Antiaddict và Waku trên Electro Cat. Chọn một mục bên dưới để xem và tải file.",
 dpIntroH:"Tải từ web & kéo thả vào app",dpIntroD:"Tiếp theo mình sẽ hướng dẫn bạn cách tải file từ website Electro Cat rồi kéo thả vào app, phòng trường hợp mục tải file trong app đang bị lỗi.",
 dpTip1H:"1/4 · Mở kho file trên web",dpTip1D:"Từ trang chủ Electro Cat, bấm vào nút **Vào kho file** ngay đây để xem toàn bộ các vùng bản đồ.",
 dpTip2H:"2/4 · Chọn vùng cần tải",dpTip2D:"Chọn vùng bản đồ bạn muốn tải (ví dụ **{reg}**) để mở các gói file bên trong.",
 dpTip3H:"3/4 · Bấm Tải để lấy file .zip",dpTip3D:"Bấm nút **Tải** ở bộ file bạn cần. Trình duyệt sẽ tải về sẵn một file **.zip** gọn gàng.",
 dpTip4H:"4/4 · Kéo thẳng file .zip vào app",dpTip4D:"Mở **Downloads**, cầm đúng file **.zip** (nhớ **không giải nén** ra thư mục!) rồi kéo thả thẳng vào cửa sổ app để app tự giải nén và nhảy đúng vùng.",
 dpDropAct:"Xem thả thử",
 dpZipOk:"✓ Kéo file này",dpFoldNo:"✕ Không giải nén",dpZipType:"Tệp ZIP",
 dpDoneH:"Kéo thả là xong",dpDoneD:"Khi tải file từ web, chỉ cần kéo thẳng file .zip vào cửa sổ app (không giải nén). App tự đọc tên file, xếp đúng vùng và nhảy tới đó luôn.",dpReplay:"Xem lại",u5next:"Sang bước 6",
 un1H:"Mục File Không Chính Thức",un1D:"Chỗ cất riêng cho mọi file waypoint ngoài kho chính thức (file tự tìm hoặc nguồn ngoài). Bấm Tiếp tục để mở mục này và xem từng công cụ bên trong nhé.",
 un2H:"Phân loại gọn theo từng vùng",un2D:"Bảng Danh mục này chia sẵn theo từng vùng bản đồ (có nút lọc chỉ hiện mục có file). Khi kéo thả file đang đứng ở mục nào thì file sẽ vào thẳng mục đó.",
 un3H:"Danh sách file tự thêm",un3D:"Các file tự thêm nằm ở phía dưới. Mỗi dòng đều có nút Đọc ghi chú, ghim sao ☆, Dùng nạp vào game, đổi tên ✎, chuyển mục → và xóa 🗑.",
 unZipBase:"Rương Mondstadt",
 unZipH:"Kéo thả file .zip vào mục này",unZipD:"Với file waypoint từ ngoài, chỉ cần kéo thẳng file **.zip** (ví dụ **Rương Mondstadt.zip**) vào đây - không giải nén. App tự bung file bên trong ra danh sách bên dưới.",
 unRenH:"Đổi tên cho dễ nhận biết (✎)",unRenD:"File giải nén bên trong đôi khi chỉ có tên chung chung như **Rương** nên rất dễ nhầm. Bấm nút cây bút **✎** để đổi tên thành **Mondstadt - Rương** cho rõ ràng mà không ảnh hưởng file gốc.",
 unRenOrig:"Rương",unRenNew:"Mondstadt - Rương",
 unMvH:"Chuyển tới đúng vùng bản đồ (→)",unMvD:"Đổi tên xong mà file vẫn đang nằm ở mục Khác? Bấm mũi tên **→** rồi chọn đúng vùng **Mondstadt**, app sẽ chuyển file sang ngay.",
 u6next:"Sang bước 7",
 unDm1:"1. Route Farm Tinh Điệp (Mẫu)",unDm2:"2. Rương Ẩn Bờ Biển (Mẫu)",unDmNote:"Mục Không Chính Thức đang trống nên app vẽ 2 dòng mẫu có đủ nút Ghim / Đổi tên / Chuyển mục. Xong hướng dẫn sẽ tự dọn sạch.",
 th1H:"Tùy biến giao diện theo gu riêng",th1D:"Nút cây cọ này mở toàn bộ bộ chỉnh giao diện: Sáng/Tối, màu tự chọn hoặc đổi theo vùng, ảnh nền riêng, hiển thị Lưới 2 cột và cả chế độ Tối ưu cực hạn.",thGo:"Xem thử vài mẫu",
 thWpH:"Mẹo nhỏ: thêm ảnh nền cho app đỡ trống",thWpD:"App mặc định nhìn hơi trống. Mở **nút cây cọ góc trên → Ảnh nền** rồi chọn tấm hình bạn thích (chỉnh được cả **Độ mờ** và **Độ tối**) là giao diện có chiều sâu và đẹp hơn hẳn. Đang lắp thử một ảnh mẫu cho bạn xem trước đó.",thWpOn:"Đang bật mẫu",thWpOff:"Đang tắt mẫu",thWpHide:"Tắt ảnh thử",thWpShow:"Bật ảnh thử",thWpNote:"Chỉ để xem thử, xong hướng dẫn sẽ tự trả về nền cũ của bạn.",
 thBarH:"Thử nhanh giao diện",thBarNote:"Chỉnh sâu hơn ở nút cây cọ góc trên.",thKeep:"Giữ mẫu này",thRevert:"Về cũ & Tiếp tục",
 th0:"Gốc của bạn",th0d:"Giao diện hiện tại của bạn",
 th1:"Hoàng hôn · Lưới",th1d:"Tối tím · Lưới 2 cột · Bo 22px",
 th2:"Kem sáng",th2d:"Chế độ Sáng nền kem · Danh sách gọn",
 th3:"Tối giản · Phải",th3d:"Giấy trắng · Lưới gọn góc vuông 6px · Cột phải · Ẩn chi tiết thừa",
 th4:"Siêu nhẹ",th4d:"Tối ưu cực hạn đơn sắc · Tắt blur",
 supH:"Cần hỗ trợ hay có thắc mắc?",supD:"Nếu gặp file lỗi hoặc app bị lỗi, hãy vào **Discord** để tụi mình hỗ trợ nhanh nhé. Còn nếu có thắc mắc gì khi dùng file, hãy mở **Website** và tìm mục **FAQ**.",
 doneH:"Xong hết rồi đó!",doneD:"Bạn đã nắm gọn cách nối thư mục uni, tải file, dùng waypoint, kéo thả file và tùy biến giao diện rồi. Giờ cứ thoải mái mở game lên và trải nghiệm nhé.",doneGo:"Bắt đầu dùng app",doneReplay:"Xem lại hướng dẫn",
 colBoxH:"Collab · Gachatool",colBoxD:"Mở thêm kho file Gachatool.com ngay trong app.",colBoxBtn:"Xem cách bật →",
 colStep1:"Chế độ Collab · 1/2",col1H:"Bấm liên tục 10 lần vào Snezhnaya",col1D:"Bấm nhanh **10 lần** vào mục **Snezhnaya** đang sáng ở cột bên trái để kích hoạt chế độ Collab cùng **Gachatool.com**. Bạn có thể tự bấm thử ngay bây giờ hoặc bấm nút bên dưới để xem tự mở nhé.",col1Auto:"Bấm thử giúp mình",col1Wait:"Đang bấm Snezhnaya ({n}/10)…",col1Later:"Để sau",
 colStep2:"Chế độ Collab · 2/2",col2H:"Đã bật chế độ Collab!",col2D:"Nút 2 logo ở góc trên phải dùng để đổi nhanh giữa kho **Gachatool.com** và **Electro Cat** (rê chuột vào sẽ hiện đủ tên). Mỗi nguồn có mục tải file riêng; sau này muốn tắt Collab, cứ bấm lại **10 lần** vào **Snezhnaya** nhé.",
 exName:"Tên",exMod:"Ngày sửa",exType:"Loại",exSize:"Kích cỡ",exFolder:"Thư mục tệp",exJson:"Tệp JSON",exItems:"{n} mục",exSel:"Đã chọn 1 mục",exEmpty:"Thư mục này trống.",
 dmTag:"Minh họa",dmNote:"Bạn chưa tải file nào nên app đang vẽ 2 dòng mẫu để hướng dẫn. Xong hướng dẫn sẽ tự dọn sạch.",dmDropNote:"Ví dụ các file vừa giải nén từ gói .zip mẫu - xong hướng dẫn sẽ tự dọn sạch.",dm1:"1. Rương (Mẫu)",dm2:"2. Tiên Linh (Mẫu)",dmRd:"Đây là file README mẫu để minh họa.\n\nKhi bạn tải file waypoint thật về, tác giả sẽ ghi ở đây:\n- Điều kiện nhiệm vụ cần mở trước\n- Điểm dịch chuyển bắt đầu\n- Lưu ý nhỏ để chạy mượt không lỗi\n\nĐóng khung này lại để thử bấm nút Dùng nhé."},
en:{title:"Welcome to Electro Cat",sub:"First time here? Let me walk you through linking your uni folder, downloading waypoint packs, and using them - takes about a minute.",
 go:"Start setup guide",later:"Maybe later",got:"Got it",next:"Next",prev:"Back",done:"Done",skip:"Skip",of:"Step {a}/{b}",
 note:"You can reopen this guide anytime using the ? button in the bottom corner.",reopen:"User guide",endT:"All set. Click ? in the bottom corner anytime if you want to run the guide again.",
 p1:"Choose your language",p2:"Electro Cat keeps waypoint files per language. Pick the one you play in: the interface, this guide and every file the app downloads later all follow it.",p3:"In use",p4:"Keep it",p5:"Tap a tile and everything switches to that language at once, then the welcome tab opens.",
 g1h:"Start with the gear button",g1d:"Tell the app where your launcher's uni folder lives. The Use button only sends waypoints into the game after this is linked.",
 g1w:"Click the highlighted gear button to open settings.",g1scan:"Looking for your uni folder…",
 g1auto:"The app found your uni folder automatically. Click Done to move to the next step.",
 g1ready:"The app found your uni folder automatically. Click Done to move to the next step.",
 g1multi:"A few uni folders showed up. Pick the one you use, then click Done.",
 g1none:"The app didn't find your uni folder on its own. Click \"Choose another folder…\" and pick the uni folder inside your launcher.",
 g1picked:"Folder picked. Click Done to move to the next step.",
 s1h:"Download library",s1d:"All the files you need are in here. I'll give you a quick look at how to download them.",
 s1w:"Click the highlighted download button to open the library.",
 s2langH:"Pick your language first",s2langD:"Each language has its own set of waypoint packs. Pick the language you play in here before downloading.",
 s2aH:"Grab the full pack in one click",s2aD:"Want every region for the selected language? Click Download all on this card. The app downloads, unpacks, and sorts everything into each region for you.",
 s2aDG:"Want the full GachaTool pack? Click Download all on this card and the app sorts every region automatically.",
 s2aDone:"Everything here is already up to date. Whenever new packs drop, the download button will show up right on this card.",
 s2gridH:"Or browse all regions below",s2gridD:"If you don't want the full pack at once, every map region is listed right below so you can pick only the ones you need.",
 s2bH:"Download individual regions",s2bD:"To grab a single region, click the highlighted checkbox on the left to select the whole region, or click the region name to pick individual files inside.",
 s2bDG:"To grab specific regions, tick the highlighted checkbox on the card, then download from the bottom bar.",
 s2chkH:"Check for updates",s2chkD:"Whenever new maps drop or you want to refresh the store list, click this button so the app checks automatically.",
 s2next:"Next step",s2free:"Feel free to download whatever files you need. I'd recommend grabbing the full {lang} pack so everything is ready whenever you need it.",s2dlWait:"Downloading your files now. We'll move on as soon as it finishes.",s2dlDone:"All downloaded. Click × in the top right to head back to the main screen.",
 s2errH:"Couldn't load the list",s2errD:"The download list didn't load (usually a connection hiccup). Check your internet and click Check for updates to try again.",
 sbH:"Your regions live here",sbD:"Every map region sits in this sidebar, with Unofficial files tucked at the bottom for anything you drop in yourself. Each region has its own color and list - switch with a click or ↑ ↓.",
 sbGo:"Try clicking around",
 m1h:"Filter by file type",m1d:"These tabs split files into Master, Split, Teleport, Oculi, and more. Click a tab or use ← → to switch fast.",
 m1hG:"Filter by patch, area, and type",m1dG:"Pick a patch, sub-area, and file type here. The list below updates as soon as you click.",
 m1dU:"Filter the files you added yourself by group here.",
 m2h:"Search and sort",m2d:"Type a name to narrow the list, or press / to jump straight into the search box. The menu next to it changes the sort order.",
 m3h:"Each row is a waypoint file",m3dRd:"The left side shows the file name and total waypoint count. On the right you'll find README for author notes, Use to load it into the game, plus quick buttons to pin, rename, or delete.",
 m3d:"The left side shows the file name and total waypoint count. On the right is the Use button to load it into the game, plus quick buttons to pin, rename, or delete.",
 m3eH:"Your files show up here",m3eD:"Once you download packs or drop .zip / .json files here, each file appears as a row where you can read its README and click Use.",
 mRdH:"Always read the README first",mRdD:"Don't skip this button. Open README to check the author's notes (quest requirements, starting spot, or tips to avoid issues). Feel free to open it now, then close it to continue.",
 u1H:"Try clicking Use",u1D:"Look at the live File Explorer preview of your uni folder below. Click the highlighted Use button to watch the app paste waypoints.json straight in.",
 u1DNoRd:"Always check a file's README when it has one. Look at the File Explorer preview below, then click the highlighted Use button to paste it into your uni folder.",
 u1W:"Click the highlighted Use button to load the file into your uni folder.",
 u2H:"Now try a different Use button",u2D:"Look at File Explorer in the bottom-left corner: waypoints.json is now inside uni. Click Use on this row and watch its size and modified time update right away.",
 u2W:"Click the highlighted Use button and watch waypoints.json update in File Explorer below.",
 uDoneH:"Try clicking around",uDoneD:"Every time you click Use, the app replaces waypoints.json in your uni folder and backs up the previous copy into _electrocat_backup. Feel free to keep clicking Use to watch File Explorer update live, then move on to Step 5.",
 uDone1D:"As shown in the bottom-left corner, waypoints.json is now inside your uni folder. Feel free to click Use again if you like, then move on to Step 5.",
 u4next:"Step 5",
 dpWebHero:"The Teleport Files Archive of ",dpWebSub:"Tele files for Unicore, Antiaddict and Waku (Genshin) on the Electro Cat server. All files are made by pxtk.08 and free to download here.",dpWebGo:"Browse files",dpWebFiles:"File Library",dpWebGuide:"Guide",dpWebDl:"Download",dpWebDlDone:"Downloaded",dpWebStat:"693 files in 16 sections, last updated 15/12/2026.",dpWebAll:"All sections →",dpWebFSub:"Tele files for Unicore, Antiaddict and Waku on Electro Cat. Pick a section below to browse and download.",
 dpIntroH:"Download from web & drag into app",dpIntroD:"Next I'll show you how to download files from the Electro Cat website and drop them into the app, in case the built-in download library has an error.",
 dpTip1H:"1/4 · Open the web file library",dpTip1D:"On the Electro Cat homepage, click **Browse files** right here to open the region catalog.",
 dpTip2H:"2/4 · Pick a region",dpTip2D:"Choose the map region you need (for example **{reg}**) to open its packs.",
 dpTip3H:"3/4 · Click Download for the .zip",dpTip3D:"Click **Download** on the pack you want. Your browser saves a ready-to-use **.zip** file.",
 dpTip4H:"4/4 · Drag the .zip straight into the app",dpTip4D:"Open **Downloads**, grab the **.zip** file (**do not unzip** it into a folder!), and drop it straight onto the app window.",
 dpDropAct:"Watch drop",
 dpZipOk:"✓ Drop this .zip",dpFoldNo:"✕ Don't unzip",dpZipType:"ZIP File",
 dpDoneH:"Drag, drop, done",dpDoneD:"Whenever you download a pack from the web, just drop the .zip straight onto the window - no unzipping needed. The app sorts it and takes you right there.",dpReplay:"Replay",u5next:"Step 6",
 un1H:"Unofficial Files",un1D:"A dedicated home for waypoint files from outside the official library. Click Next to open it and look through its tools.",
 un2H:"Sort neatly by region",un2D:"This Category panel organizes files by map region (with a filter to show only non-empty regions). Any dropped file goes right into the open category.",
 un3H:"Your custom file list",un3D:"Files you add appear below. Each row has Read for notes, ☆ pin to top, Use to load into the game, ✎ Rename, → Move to another region, and 🗑 Delete.",
 unZipBase:"Mondstadt Chests",
 unZipH:"Drop a .zip file right here",unZipD:"For external packs, just drag the **.zip** file (for example **Mondstadt Chests.zip**) straight onto Unofficial - no unzipping. The app unpacks its file into the list below.",
 unRenH:"Rename so it is easy to spot (✎)",unRenD:"Sometimes the unpacked file only has a generic name like **Chests**. Click the pencil **✎** to rename it to **Mondstadt - Chests** inside the app without altering the original file.",
 unRenOrig:"Chests",unRenNew:"Mondstadt - Chests",
 unMvH:"Move to the right region (→)",unMvD:"Still sitting in Other after renaming? Click **→** and choose **Mondstadt** to move it straight into the right region.",
 u6next:"Step 7",
 unDm1:"1. Crystalflies Route (Sample)",unDm2:"2. Hidden Coast Chests (Sample)",unDmNote:"Unofficial is empty right now, so the guide shows 2 sample rows with Pin, Rename, and Move. Cleared automatically when you finish.",
 th1H:"Make the interface yours",th1D:"This paintbrush opens the full Theme Studio: Light/Dark modes, custom or per-region colors, custom wallpapers, 2-column Grid view, and ultra-light Extreme Optimization.",thGo:"Preview themes",
 thWpH:"Tip: add a wallpaper so it feels less bare",thWpD:"The default canvas looks a little empty. Open the **paintbrush → Background image** and pick any picture you like (you can tune **Blur** and **Darkness** too) for a much richer look. Here is a quick live preview with a sample wallpaper.",thWpOn:"Sample on",thWpOff:"Sample off",thWpHide:"Hide sample",thWpShow:"Show sample",thWpNote:"Preview only - your original background comes back once the guide finishes.",
 thBarH:"Theme presets",thBarNote:"Fine-tune anytime with the paintbrush above.",thKeep:"Keep & Next",thRevert:"Restore & Next",
 th0:"Your current",th0d:"Your original theme settings.",
 th1:"Sunset Grid",th1d:"Dark violet · 2-column cozy Grid · Soft 22px corners · Warm amber accent.",
 th2:"Warm Cream",th2d:"Daylight cream Light mode · Compact list · Crisp 12px corners.",
 th3:"Swiss · Right",th3d:"Crisp paper white · Sharp 6px compact Grid · Slim right sidebar · Minimal info.",
 th4:"Ultra-Light",th4d:"Extreme Optimization monochrome · Zero blur or effects · Lightest RAM/GPU footprint.",
 supH:"Need help or have questions?",supD:"If a file breaks or you run into an app bug, join **Discord** for quick support. If you have questions about using waypoint files, open the **Website** and check the **FAQ** section.",
 doneH:"You're all set!",doneD:"You've covered linking your uni folder, downloading packs, applying waypoints, dragging .zip files and customizing the look. Go ahead and enjoy the app.",doneGo:"Start using app",doneReplay:"Replay guide",
 exName:"Name",exMod:"Date modified",exType:"Type",exSize:"Size",exFolder:"File folder",exJson:"JSON File",exItems:"{n} items",exSel:"1 item selected",exEmpty:"This folder is empty.",
 dmTag:"Demo",dmNote:"No files downloaded yet, so the guide is showing 2 sample rows. They disappear automatically once you finish.",dmDropNote:"Sample files unpacked from the demo .zip - cleared automatically once you finish.",dm1:"1. Chests (Sample)",dm2:"2. Seelies (Sample)",dmRd:"This is a sample README for the walkthrough.\n\nWith real packs, authors put important notes here:\n- Required quests or unlocked areas\n- Starting teleport waypoint\n- Tips to avoid issues\n\nClose this window to try clicking Use."},
ru:{title:"Добро пожаловать в Electro Cat",sub:"Первый раз здесь? За минуту покажу, как подключить папку uni, скачать наборы и загружать файлы в игру.",
 go:"Начать настройку",later:"Позже",got:"Понятно",next:"Далее",prev:"Назад",done:"Готово",skip:"Пропустить",of:"Шаг {a}/{b}",
 note:"Открыть инструкцию снова можно в любой момент кнопкой ? в правом нижнем углу.",reopen:"Инструкция",endT:"Базовая настройка готова. Нажмите ? в нижнем углу, чтобы открыть снова.",
 p1:"Выберите язык",p2:"Electro Cat хранит вэйпоинты отдельно для каждого языка. Выберите тот, на котором играете: интерфейс, подсказки и все будущие загрузки будут на нём.",p3:"Сейчас",p4:"Оставить",p5:"Нажмите плитку - всё сразу сменит язык, затем откроется приветствие.",
 g1h:"Начните с шестерёнки",g1d:"Укажите, где лежит папка uni лаунчера. Кнопка «Применить» заработает только после этого.",
 g1w:"Нажмите на подсвеченную шестерёнку, чтобы открыть настройки.",g1scan:"Ищем папку uni на компьютере…",
 g1auto:"Папка uni нашлась сама. Нажмите «Готово», чтобы перейти дальше.",
 g1ready:"Папка uni нашлась сама. Нажмите «Готово», чтобы перейти дальше.",
 g1multi:"Нашлось несколько папок uni. Выберите нужную и нажмите «Готово».",
 g1none:"Папка uni не нашлась автоматически. Нажмите «Выбрать другую папку…» и укажите папку uni в лаунчере.",
 g1picked:"Папка выбрана. Нажмите «Готово», чтобы перейти дальше.",
 s1h:"Загрузка данных",s1d:"Все нужные файлы здесь. Коротко покажу, как их скачивать.",
 s1w:"Нажмите на подсвеченную кнопку загрузки, чтобы открыть каталог.",
 s2langH:"Сначала выберите язык",s2langD:"Для каждого языка есть свой набор файлов. Выберите здесь язык игры перед загрузкой.",
 s2aH:"Скачать всё разом",s2aD:"Хотите сразу все регионы для выбранного языка - нажмите «Скачать всё» на этой карточке. Приложение само распакует и разложит файлы.",
 s2aDG:"Чтобы скачать весь набор GachaTool, нажмите «Скачать всё» на этой карточке - регионы разложатся сами.",
 s2aDone:"Все файлы уже актуальны. Как только появятся обновления, кнопка загрузки снова появится здесь.",
 s2gridH:"Или выберите среди регионов ниже",s2gridD:"Если не нужно скачивать всё сразу, ниже собраны все регионы карты, чтобы выбрать только нужные.",
 s2bH:"Загрузка отдельных регионов",s2bD:"Чтобы скачать один регион, отметьте подсвеченную галочку слева или нажмите на название региона для выбора отдельных файлов.",
 s2bDG:"Чтобы скачать отдельные регионы, отметьте подсвеченную галочку на карточке и скачайте через нижнюю панель.",
 s2chkH:"Проверить обновления",s2chkD:"Когда выйдут новые карты или нужно обновить список, нажмите эту кнопку для проверки.",
 s2next:"К шагу 3",s2free:"Спокойно скачивайте нужные файлы. Советую сразу скачать полный набор ({lang}), чтобы потом всё было под рукой.",s2dlWait:"Идёт загрузка. Как закончится, перейдём к следующему шагу.",s2dlDone:"Загрузка готова. Нажмите × в правом верхнем углу, чтобы вернуться на главный экран.",
 s2errH:"Не удалось загрузить список",s2errD:"Список файлов не загрузился (возможно, нет сети). Проверьте подключение и нажмите «Проверить обновления».",
 sbH:"Список регионов слева",sbD:"Все регионы карты собраны здесь, а внизу - «Неофициальные» для ваших файлов. У каждого региона свой цвет и список, переключать можно кликом или стрелками ↑ ↓.",
 sbGo:"Попробовать",
 m1h:"Фильтр по типу файла",m1d:"Вкладки делят файлы по типам: общие, отдельные, телепорты, Очи и т.д. Переключайте кликом или стрелками ← →.",
 m1hG:"Фильтр по патчу, зоне и типу",m1dG:"Здесь выбираются версия, подзона и тип файла - список ниже обновляется сразу.",
 m1dU:"Здесь фильтруются файлы, которые вы добавили вручную.",
 m2h:"Поиск и сортировка",m2d:"Введите название для поиска или нажмите /, чтобы сразу попасть в поле. Рядом - выбор сортировки.",
 m3h:"Каждая строка - файл вэйпоинтов",m3dRd:"Слева указано название и число точек внутри. Справа - README с заметками, кнопка «Применить» для загрузки в игру и значки закладки, переименования и удаления.",
 m3d:"Слева указано название и число точек внутри. Справа - кнопка «Применить» для загрузки в игру и значки закладки, переименования и удаления.",
 m3eH:"Здесь появится список файлов",m3eD:"После загрузки наборов или перетаскивания .zip / .json файлы появятся строками с кнопками README и «Применить».",
 mRdH:"Сначала обязательно прочитайте README",mRdD:"Не пропускайте эту кнопку: в README автор указывает требования к заданиям и важные советы. Можно открыть сейчас, а потом закрыть и пойти дальше.",
 u1H:"Попробуйте нажать «Применить»",u1D:"Посмотрите на мини-проводник папки uni внизу. Нажмите подсвеченную кнопку «Применить», чтобы увидеть, как файл waypoints.json вставится туда.",
 u1DNoRd:"Не забывайте открывать README, если он есть. Посмотрите на мини-проводник внизу и нажмите «Применить», чтобы скопировать файл в папку uni.",
 u1W:"Нажмите подсвеченную кнопку «Применить», чтобы загрузить файл в папку uni.",
 u2H:"Нажмите «Применить» у другой строки",u2D:"Посмотрите на мини-проводник внизу: waypoints.json уже там. Нажмите «Применить» в этой строке и увидите, как файл обновится, а старый сохранится в резерв.",
 u2W:"Нажмите «Применить» и смотрите, как обновится waypoints.json в окне внизу.",
 uDoneH:"Попробуйте ещё",uDoneD:"При каждом нажатии «Применить» приложение обновляет waypoints.json и сохраняет старый файл в _electrocat_backup. Можете ещё покликать «Применить», а потом перейти к шагу 5.",
 uDone1D:"Как видно в мини-проводнике внизу, waypoints.json уже в папке uni. Переходите к шагу 5, когда будете готовы.",
 u4next:"К шагу 5",
 dpWebHero:"Архив вэйпоинтов ",dpWebSub:"Файлы телепорта для Unicore, Antiaddict и Waku (Genshin) от pxtk.08, бесплатная загрузка.",dpWebGo:"Открыть каталог",dpWebFiles:"Каталог файлов",dpWebGuide:"Гид",dpWebDl:"Скачать",dpWebDlDone:"Скачано",dpWebStat:"693 файла в 16 разделах · обновлено 15/12/2026.",dpWebAll:"Все разделы →",dpWebFSub:"Выберите регион ниже, чтобы открыть и скачать .zip файлы.",
 dpIntroH:"Загрузка с сайта и перетаскивание",dpIntroD:"Далее покажу, как скачать файлы с сайта Electro Cat и перетащить их в приложение, если встроенный каталог временно не работает.",
 dpTip1H:"1/4 · Откройте каталог на сайте",dpTip1D:"На главной странице сайта нажмите **Открыть каталог** прямо здесь.",
 dpTip2H:"2/4 · Выберите регион",dpTip2D:"Выберите нужный регион (например, **{reg}**), чтобы открыть его архивы.",
 dpTip3H:"3/4 · Скачайте файл .zip",dpTip3D:"Нажмите **Скачать** у нужного набора - браузер сохранит готовый файл **.zip**.",
 dpTip4H:"4/4 · Перетащите .zip в окно",dpTip4D:"Откройте **Загрузки**, возьмите файл **.zip** (**не распаковывайте** его!) и перетащите прямо в приложение.",
 dpDropAct:"Показать",
 dpZipOk:"✓ Этот .zip",dpFoldNo:"✕ Не распаковывать",dpZipType:"Файл ZIP",
 dpDoneH:"Перетащил - и готово",dpDoneD:"Скачали файл с сайта - просто перетащите .zip в окно приложения без распаковки. Оно само разложит файлы и сразу откроет нужный регион.",dpReplay:"Повторить",u5next:"К шагу 6",
 un1H:"Неофициальные файлы",un1D:"Отдельный раздел для ваших сторонних маршрутов. Нажмите «Далее», чтобы открыть раздел и посмотреть инструменты.",
 un2H:"Сортировка по регионам",un2D:"Меню «Категория» делит файлы по регионам (есть фильтр только с файлами). Новые файлы попадают прямо в открытую категорию.",
 un3H:"Список ваших файлов",un3D:"Добавленные файлы отображаются ниже. В каждой строке: заметки, ☆ закладка, «Применить», ✎ переименование, → перенос и 🗑 удаление.",
 unZipBase:"Сундуки Мондштадта",
 unZipH:"Перетащите .zip сюда",unZipD:"Просто перетащите сторонний **.zip** (например, **Сундуки Мондштадта.zip**) прямо в этот раздел без распаковки - файл появится ниже.",
 unRenH:"Переименование для удобства (✎)",unRenD:"Внутри архива файл может называться просто **Сундуки**. Нажмите **✎**, чтобы переименовать его в **Mondstadt - Сундуки** (исходный файл не изменится).",
 unRenOrig:"Сундуки",unRenNew:"Mondstadt - Сундуки",
 unMvH:"Перенос в нужный регион (→)",unMvD:"Файл всё ещё в «Другом»? Нажмите **→** и выберите **Mondstadt**, чтобы сразу перенести его в нужный регион.",
 u6next:"К шагу 7",
 unDm1:"1. Маршрут бабочек (пример)",unDm2:"2. Скрытые сундуки (пример)",unDmNote:"Раздел пока пуст, показаны 2 примера с кнопками закладки, переименования и переноса. После завершения они исчезнут.",
 th1H:"Настройте вид под себя",th1D:"Кисточка открывает все настройки темы: светлый/тёмный режим, цвета, свои обои, сетка в 2 колонки и режим экстремальной оптимизации.",thGo:"Посмотреть примеры",
 thWpH:"Совет: добавьте фон, чтобы окно не было пустым",thWpD:"Без фона интерфейс выглядит пустовато. Откройте **кисточку → Фоновое изображение** и выберите картинку (можно настроить **Размытие** и **Затемнение**). Вот живой пример с фоном.",thWpOn:"Пример вкл",thWpOff:"Пример выкл",thWpHide:"Скрыть пример",thWpShow:"Показать пример",thWpNote:"Только предпросмотр - после гида вернётся ваш прежний фон.",
 thBarH:"Примеры оформления",thBarNote:"Всё собрано встроенными настройками - можно оставить любой вариант или вернуть прежний.",thKeep:"Оставить и далее",thRevert:"Вернуть и далее",
 th0:"Ваш текущий",th0d:"Ваши исходные настройки темы.",
 th1:"Закат · Сетка",th1d:"Тёмный фон · Сетка 2 колонки · Мягкие углы 22px · Янтарный акцент.",
 th2:"Крем · Светлая",th2d:"Светлая кремовая тема · Компактный список · Аккуратные углы 12px.",
 th3:"Минимал · Справа",th3d:"Бумажный белый · Чёткая сетка 6px · Узкая панель справа · Без лишнего.",
 th4:"Ультра-лёгкий",th4d:"Экстремальная оптимизация · Без эффектов и размытия · Минимум нагрузки.",
 supH:"Нужна помощь или есть вопросы?",supD:"Если файл не работает или возникла ошибка в приложении, заходите в **Discord** - поможем. А если есть вопросы по использованию файлов, откройте **Website** и раздел **FAQ**.",
 doneH:"Всё готово!",doneD:"Вы разобрались с папкой uni, загрузкой файлов, применением маршрутов, перетаскиванием .zip и настройкой темы. Можно спокойно пользоваться приложением.",doneGo:"Начать работу",doneReplay:"Повторить гид",
 exName:"Имя",exMod:"Дата изменения",exType:"Тип",exSize:"Размер",exFolder:"Папка с файлами",exJson:"Файл JSON",exItems:"Элементов: {n}",exSel:"Выбран 1 элемент",exEmpty:"Эта папка пуста.",
 dmTag:"Пример",dmNote:"Файлы ещё не скачаны, поэтому показаны 2 примера для инструкции. После завершения они исчезнут.",dmDropNote:"Пример файлов из демо .zip - исчезнут автоматически после завершения.",dm1:"1. Сундуки (пример)",dm2:"2. Феи (пример)",dmRd:"Это пример README для демонстрации.\n\nВ реальных наборах автор пишет здесь требования к заданиям, стартовую точку и советы.\n\nЗакройте окно, чтобы попробовать кнопку «Применить»."},
pt:{title:"Bem-vindo ao Electro Cat",sub:"Primeira vez por aqui? Em um minutinho te mostro como ligar a pasta uni, baixar os pacotes e usar os waypoints.",
 go:"Começar guia",later:"Depois",got:"Entendi",next:"Próximo",prev:"Voltar",done:"Concluído",skip:"Pular",of:"Passo {a}/{b}",
 note:"Você pode abrir este guia de novo quando quiser pelo botão ? no canto inferior.",reopen:"Guia de uso",endT:"Tudo certo com o básico. Clique em ? no canto inferior sempre que quiser ver de novo.",
 p1:"Escolha o seu idioma",p2:"O Electro Cat guarda os waypoints por idioma. Escolha o que você joga: interface, guia e todos os arquivos baixados depois seguem esse idioma.",p3:"Em uso",p4:"Manter",p5:"Toque num quadro: tudo muda para aquele idioma na hora e a boas-vindas abre em seguida.",
 g1h:"Comece pela engrenagem",g1d:"Mostre ao app onde fica a pasta uni do launcher. O botão Usar só envia os waypoints depois disso.",
 g1w:"Clique na engrenagem destacada para abrir as configurações.",g1scan:"Procurando a pasta uni neste PC…",
 g1auto:"O app achou a pasta uni sozinho. Clique em Concluir para ir ao próximo passo.",
 g1ready:"O app achou a pasta uni sozinho. Clique em Concluir para ir ao próximo passo.",
 g1multi:"Apareceram várias pastas uni. Escolha a que você usa e clique em Concluir.",
 g1none:"O app não achou a pasta uni sozinho. Clique em \"Escolher outra pasta…\" e selecione a pasta uni do launcher.",
 g1picked:"Pasta escolhida. Clique em Concluir para ir ao próximo passo.",
 s1h:"Biblioteca de downloads",s1d:"Todos os arquivos que você precisa estão aqui. Vou mostrar rapidinho como baixar.",
 s1w:"Clique no botão de download destacado para abrir a biblioteca.",
 s2langH:"Escolha o idioma primeiro",s2langD:"Cada idioma tem seu próprio conjunto de arquivos. Selecione aqui o idioma do seu jogo antes de baixar.",
 s2aH:"Baixar tudo de uma vez",s2aD:"Quer todas as regiões no idioma escolhido? Clique em Baixar tudo neste cartão. O app baixa, extrai e organiza tudo sozinho.",
 s2aDG:"Para baixar todo o pacote GachaTool, clique em Baixar tudo neste cartão - cada região entra no lugar certo.",
 s2aDone:"Tudo por aqui já está atualizado. Quando sair novidade, o botão de download volta a aparecer neste cartão.",
 s2gridH:"Ou escolha nas regiões abaixo",s2gridD:"Se não quiser baixar tudo de uma vez, todas as regiões do mapa ficam logo abaixo para escolher só as que precisa.",
 s2bH:"Baixar por região",s2bD:"Para pegar uma região separada, marque a caixinha destacada à esquerda ou clique no nome da região para escolher arquivos soltos.",
 s2bDG:"Para baixar regiões específicas, marque a caixinha destacada no cartão e baixe pela barra inferior.",
 s2chkH:"Verificar atualizações",s2chkD:"Quando saírem mapas novos ou quiser atualizar a lista, clique aqui para o app verificar.",
 s2next:"Passo 3",s2free:"Fique à vontade para baixar os arquivos que precisar. Recomendo baixar o pacote completo de {lang} para ficar mais prático depois.",s2dlWait:"Baixando os arquivos. Assim que terminar, vamos para o próximo passo.",s2dlDone:"Download pronto. Clique no × no canto superior direito para voltar à tela principal.",
 s2errH:"Não foi possível carregar a lista",s2errD:"A lista não carregou (pode ser a conexão). Confira a internet e clique em Verificar atualizações.",
 sbH:"Regiões na barra lateral",sbD:"Todas as regiões ficam nesta coluna, com Não oficiais embaixo para o que você adicionar. Cada região tem sua cor e lista própria - troque clicando ou com ↑ ↓.",
 sbGo:"Testar agora",
 m1h:"Filtrar por tipo de arquivo",m1d:"As abas separam os arquivos em Gerais, Separados, Teleporte, Olhos e mais. Troque clicando ou com as setas ← →.",
 m1hG:"Filtrar por versão, área e tipo",m1dG:"Escolha a versão, subárea e tipo de arquivo por aqui - a lista abaixo muda na hora.",
 m1dU:"Filtre os arquivos que você adicionou por grupo.",
 m2h:"Buscar e ordenar",m2d:"Digite para filtrar a lista ou aperte / para pular direto para a busca. O menu ao lado muda a ordenação.",
 m3h:"Cada linha é um arquivo de waypoints",m3dRd:"À esquerda aparecem o nome e o total de pontos. À direita ficam o README com avisos, o botão Usar para carregar no jogo e os atalhos para fixar, renomear ou apagar.",
 m3d:"À esquerda aparecem o nome e o total de pontos. À direita ficam o botão Usar para carregar no jogo e os atalhos para fixar, renomear ou apagar.",
 m3eH:"Seus arquivos aparecem aqui",m3eD:"Depois de baixar pacotes ou arrastar arquivos .zip / .json para cá, cada arquivo aparece em uma linha pronta para abrir o README e clicar em Usar.",
 mRdH:"Leia o README antes de usar",mRdD:"Não pule este botão. O README traz avisos importantes do autor (requisitos de missão, ponto inicial e dicas). Pode abrir agora e fechar para continuar.",
 u1H:"Teste o botão Usar",u1D:"Veja a prévia do Explorador da pasta uni logo abaixo. Clique no botão Usar destacado para ver o app colar waypoints.json lá dentro.",
 u1DNoRd:"Lembre sempre de ler o README quando houver. Olhe a prévia abaixo e clique no botão Usar destacado para colar o arquivo na pasta uni.",
 u1W:"Clique no botão Usar destacado para enviar o arquivo à pasta uni.",
 u2H:"Agora clique em outro botão Usar",u2D:"Olhe a prévia do Explorador abaixo: o waypoints.json já está lá. Clique em Usar nesta outra linha para ver o app substituir o arquivo e guardar o backup.",
 u2W:"Clique no botão Usar destacado e veja o waypoints.json mudar na prévia abaixo.",
 uDoneH:"Teste à vontade",uDoneD:"Sempre que você clicar em Usar, o app troca o waypoints.json na pasta uni e salva o anterior em _electrocat_backup. Teste quantos quiser e clique em Passo 5 quando terminar.",
 uDone1D:"Como mostra a prévia abaixo, o waypoints.json já está dentro da pasta uni. Avance para o Passo 5 quando quiser.",
 u4next:"Passo 5",
 dpWebHero:"Arquivo de teleporte ",dpWebSub:"Arquivos de teleporte para Unicore, Antiaddict e Waku (Genshin) feitos por pxtk.08, download gratuito.",dpWebGo:"Abrir biblioteca",dpWebFiles:"Biblioteca",dpWebGuide:"Guia",dpWebDl:"Baixar",dpWebDlDone:"Baixado",dpWebStat:"693 arquivos em 16 seções · atualizado em 15/12/2026.",dpWebAll:"Todas as seções →",dpWebFSub:"Escolha uma região abaixo para ver e baixar os arquivos .zip.",
 dpIntroH:"Baixar do site e arrastar para o app",dpIntroD:"A seguir vou mostrar como baixar arquivos do site Electro Cat e arrastá-los para o app, caso a biblioteca de downloads interna esteja com erro.",
 dpTip1H:"1/4 · Abra a biblioteca no site",dpTip1D:"Na página inicial do site Electro Cat, clique em **Abrir biblioteca** bem aqui.",
 dpTip2H:"2/4 · Escolha uma região",dpTip2D:"Escolha a região que precisa (por exemplo **{reg}**) para abrir os pacotes.",
 dpTip3H:"3/4 · Clique em Baixar (.zip)",dpTip3D:"Clique em **Baixar** no pacote desejado. O navegador salva um arquivo **.zip** pronto.",
 dpTip4H:"4/4 · Arraste o .zip para o app",dpTip4D:"Em **Downloads**, pegue o arquivo **.zip** (**não descompacte** em pasta!) e arraste direto para a janela do app.",
 dpDropAct:"Ver arrasto",
 dpZipOk:"✓ Arraste o .zip",dpFoldNo:"✕ Não extrair",dpZipType:"Arquivo ZIP",
 dpDoneH:"Arrastou, pronto",dpDoneD:"Ao baixar do site, arraste o arquivo .zip direto para a janela sem extrair. O app lê o nome, organiza e já abre a região para você.",dpReplay:"Ver de novo",u5next:"Passo 6",
 un1H:"Arquivos Não Oficiais",un1D:"Espaço próprio para rotas de fora do acervo oficial. Clique em Próximo para abrir e ver as ferramentas.",
 un2H:"Categorias por região",un2D:"Este painel Categoria separa tudo por região (com filtro só com arquivos). Soltar um arquivo envia direto para a categoria aberta.",
 un3H:"Seus arquivos adicionados",un3D:"Seus arquivos aparecem abaixo. Cada linha traz Ler notas, ☆ fixar, Usar no jogo, ✎ renomear, → mover e 🗑 apagar.",
 unZipBase:"Baús Mondstadt",
 unZipH:"Solte um arquivo .zip aqui",unZipD:"Para rotas externas, arraste o **.zip** (como **Baús Mondstadt.zip**) direto para cá sem extrair. O app extrai o arquivo logo abaixo.",
 unRenH:"Renomear para identificar (✎)",unRenD:"Às vezes o arquivo interno vem só como **Baús**. Clique em **✎** para renomear para **Mondstadt - Baús** no app sem alterar o arquivo original.",
 unRenOrig:"Baús",unRenNew:"Mondstadt - Baús",
 unMvH:"Mover para a região certa (→)",unMvD:"Ainda está em Outros? Clique em **→** e escolha **Mondstadt** para mover direto para a região certa.",
 u6next:"Passo 7",
 unDm1:"1. Rota de Borboletas (Exemplo)",unDm2:"2. Baús Escondidos (Exemplo)",unDmNote:"A aba está vazia, então mostramos 2 exemplos com Fixar, Renomear e Mover. Tudo some ao terminar.",
 th1H:"Personalize o visual",th1D:"O pincel abre todo o estúdio de tema: Claro/Escuro, cores livres ou por região, papel de parede, grade em 2 colunas e Otimização Extrema.",thGo:"Ver amostras",
 thWpH:"Dica: coloque uma imagem de fundo",thWpD:"O fundo padrão fica um pouco vazio. Abra o **pincel → Imagem de fundo** e escolha uma foto (dá para ajustar **Desfoque** e **Escurecimento**) para deixar tudo bem mais bonito. Veja uma prévia ao vivo.",thWpOn:"Prévia ativa",thWpOff:"Prévia oculta",thWpHide:"Ocultar prévia",thWpShow:"Mostrar prévia",thWpNote:"Só demonstração - seu fundo original volta ao finalizar o guia.",
 thBarH:"Amostras de visual",thBarNote:"Tudo montado com os próprios controles do app - pode manter uma ou voltar ao seu.",thKeep:"Manter e seguir",thRevert:"Voltar e seguir",
 th0:"Seu original",th0d:"Suas configurações originais de tema.",
 th1:"Pôr do Sol · Grade",th1d:"Escuro violeta · Grade 2 colunas · Cantos 22px · Destaque âmbar.",
 th2:"Creme Claro",th2d:"Modo Claro creme · Lista compacta · Cantos suaves de 12px.",
 th3:"Minimal · Direita",th3d:"Branco papel · Grade compacta 6px · Barra direita fina · Visual limpo.",
 th4:"Ultra Leve",th4d:"Otimização extrema monocromática · Zero efeitos/blur · Máxima leveza.",
 supH:"Precisa de ajuda ou tem dúvidas?",supD:"Se algum arquivo ou o app der erro, entre no **Discord** para pedir suporte. Se tiver dúvidas sobre como usar os arquivos, abra o **Website** e veja a seção **FAQ**.",
 doneH:"Tudo pronto!",doneD:"Você já viu como ligar a pasta uni, baixar pacotes, aplicar waypoints, arrastar arquivos .zip e personalizar o visual. Agora é só aproveitar o app.",doneGo:"Começar a usar",doneReplay:"Rever guia",
 exName:"Nome",exMod:"Data de modificação",exType:"Tipo",exSize:"Tamanho",exFolder:"Pasta de arquivos",exJson:"Arquivo JSON",exItems:"{n} itens",exSel:"1 item selecionado",exEmpty:"Esta pasta está vazia.",
 dmTag:"Exemplo",dmNote:"Como ainda não há arquivos baixados, o guia mostra 2 linhas de exemplo. Elas somem ao terminar.",dmDropNote:"Exemplo dos arquivos extraídos do .zip de demonstração - somem ao terminar.",dm1:"1. Baús (Exemplo)",dm2:"2. Seelies (Exemplo)",dmRd:"Este é um README de exemplo para o guia.\n\nNos pacotes reais, o autor coloca aqui requisitos de missão, ponto inicial e dicas.\n\nFeche esta janela para testar o botão Usar."},
zh:{title:"欢迎使用 Electro Cat",sub:"第一次用吗？花一分钟带你快速走一遍关联 uni 文件夹、下载数据和使用文件的方法。",
 go:"开始配置引导",later:"以后再说",got:"知道了",next:"继续",prev:"返回",done:"完成",skip:"跳过",of:"第 {a}/{b} 步",
 note:"以后想再看引导，随时点右下角的 ? 按钮就行。",reopen:"使用说明",endT:"基础引导已完成，随时点右下角的 ? 可以重看。",
 p1:"选择你要使用的语言",p2:"Electro Cat 按语言分开存放路径点文件。选你在游戏里用的语言：界面、引导以及之后自动下载的文件都会跟随它。",p3:"当前",p4:"保持不改",p5:"点一格，所有文字立刻换成那种语言，然后继续打开欢迎页。",
 g1h:"先点右上角的齿轮",g1d:"在这里指定启动器的 uni 文件夹。关联好之后，“使用”按钮才能把文件写进游戏。",
 g1w:"点亮起的齿轮按钮打开设置。",g1scan:"正在查找电脑上的 uni 文件夹…",
 g1auto:"应用已经自动找到文件夹，点“完成”进入下一步。",
 g1ready:"应用已经自动找到文件夹，点“完成”进入下一步。",
 g1multi:"找到了好几个 uni 文件夹，选你平时用的那个，再点“完成”。",
 g1none:"没能自动找到 uni 文件夹。点“选择其他文件夹…”，手动选启动器里的 uni 文件夹。",
 g1picked:"选好了，点“完成”进入下一步。",
 s1h:"数据下载库",s1d:"需要的文件都在这里，先带你简单看一下怎么下载。",
 s1w:"点亮起的下载按钮打开仓库。",
 s2langH:"先选择语言",s2langD:"每种语言对应独立的文件包，下载前记得先在这里切到你游戏用的语言。",
 s2aH:"一键下载全套",s2aD:"想一次拿齐所选语言的所有地区，直接点这张卡片上的“全部下载”，解压和归类都会自动完成。",
 s2aDG:"想下全套 GachaTool 数据，直接点这张卡片上的“全部下载”即可自动归类。",
 s2aDone:"这里的文件都已经是最新版本了。以后仓库有更新时，下载按钮会重新出现在这里。",
 s2gridH:"或从下方地区列表挑选",s2gridD:"如果不想一次全下，下方列出了所有地图地区，方便你按需挑选。",
 s2bH:"按地区单独下载",s2bD:"想只下某个地区，点左侧亮起的勾选框就能选中整个地区，或者点地区名进去挑单个文件。",
 s2bDG:"想按地区下载，勾选卡片上亮起的方框，再从底部栏下载即可。",
 s2chkH:"检查更新",s2chkD:"以后出新地图或想刷新列表时，点这个按钮就能自动检查更新。",
 s2next:"进入第 3 步",s2free:"可以放心下载你需要的文件，建议把 {lang} 全套都下载下来，以后用起来会更方便。",s2dlWait:"正在下载文件，完成后会自动进入下一步。",s2dlDone:"下载完成，点右上角的 × 返回主界面。",
 s2errH:"暂时无法加载列表",s2errD:"暂时拉不到文件列表（可能是网络问题），检查网络后点“检查更新”重试。",
 sbH:"左侧地区栏",sbD:"所有地图地区都在这一栏，底部还有“非官方文件”放你自己添加的内容。每个地区都有独立配色和列表，点击或按 ↑ ↓ 即可切换。",
 sbGo:"点着试试",
 m1h:"按文件类型筛选",m1d:"顶部标签分好了整合、分列、传送锚点、神瞳等分类，可以直接点击或按 ← → 切换。",
 m1hG:"按版本、区域与类型筛选",m1dG:"这里可以按版本、子区域和类型筛选，下方列表会立刻跟着变化。",
 m1dU:"这里按分组筛选你自己添加的文件。",
 m2h:"搜索与排序",m2d:"输入名称即可筛选列表，按 / 直接跳到搜索框，旁边的下拉菜单可以切换排序方式。",
 m3h:"每一行都是一个路径点文件",m3dRd:"左侧显示文件名和包含的传送点数量；右侧有查看说明的 README、载入游戏的“使用”，以及收藏、重命名和删除按钮。",
 m3d:"左侧显示文件名和包含的传送点数量；右侧有载入游戏的“使用”，以及收藏、重命名和删除按钮。",
 m3eH:"文件列表显示在这里",m3eD:"下载数据或把 .zip / .json 拖进来后，每个文件都会列在这里，随时看 README 并点击“使用”。",
 mRdH:"使用前务必先看 README",mRdD:"别跳过这个按钮：作者会在 README 里写明任务前置、起始位置和注意事项。现在就能点开看一眼，关掉后继续。",
 u1H:"试着点一下“使用”",u1D:"看左下角已经打开的 uni 文件夹模拟窗口。点亮起的“使用”按钮，就能看到应用把 waypoints.json 直接贴进去。",
 u1DNoRd:"有 README 的文件记得先看说明。看左下角的模拟窗口，再点一下亮起的“使用”把文件写入 uni 文件夹。",
 u1W:"点亮起的“使用”按钮载入文件到 uni 文件夹。",
 u2H:"再点另一个“使用”试试",u2D:"看左下角的资源管理器：waypoints.json 已经贴进去了。再点这一行的“使用”，就能看到应用直接覆盖新文件并备份旧文件。",
 u2W:"点亮起的“使用”按钮，观察左下角窗口里 waypoints.json 的变化。",
 uDoneH:"随便多点几次试试",uDoneD:"每次点“使用”都会自动替换 uni 里的 waypoints.json 并把旧版存进 _electrocat_backup。可以多点几次看左下角的变化，试好了点“进入第 5 步”。",
 uDone1D:"像左下角窗口展示的那样，waypoints.json 已经放进 uni 文件夹了。准备好后点“进入第 5 步”。",
 u4next:"进入第 5 步",
 dpWebHero:"传送文件藏书阁 ",dpWebSub:"Electro Cat 服务器 Unicore、Antiaddict 和 Waku (原神) 传送文件库，pxtk.08 制作并免费下载。",dpWebGo:"进入文件库",dpWebFiles:"文件库",dpWebGuide:"指南",dpWebDl:"下载",dpWebDlDone:"下载完成",dpWebStat:"共 693 个文件、16 个分区 · 更新于 15/12/2026。",dpWebAll:"全部分区 →",dpWebFSub:"选择下方任意地区查看并下载对应的 .zip 文件。",
 dpIntroH:"从网页下载并拖入应用",dpIntroD:"接下来演示如何从 Electro Cat 网站下载文件并直接拖进应用，方便在内置下载库异常时备用。",
 dpTip1H:"1/4 · 打开网页文件库",dpTip1D:"在 Electro Cat 首页点击旁边的**进入文件库**按钮查看所有地区。",
 dpTip2H:"2/4 · 选择需要的地区",dpTip2D:"点选你要下载的地图地区（例如 **{reg}**）进入文件列表。",
 dpTip3H:"3/4 · 点击下载 .zip 压缩包",dpTip3D:"点对应文件包的**下载**按钮，浏览器会保存一个 **.zip** 压缩包。",
 dpTip4H:"4/4 · 把 .zip 直接拖进窗口",dpTip4D:"打开**下载**文件夹，拖住 **.zip** 文件（**不要解压**成文件夹！）直接松手到应用窗口里。",
 dpDropAct:"看拖入演示",
 dpZipOk:"✓ 拖这个 .zip",dpFoldNo:"✕ 不要解压",dpZipType:"ZIP 文件",
 dpDoneH:"拖进去就搞定",dpDoneD:"从网页下载后直接把 .zip 压缩包拖进窗口就行（无需解压），应用会自动归类并带你跳到对应地区。",dpReplay:"重播",u5next:"进入第 6 步",
 un1H:"非官方文件专区",un1D:"专门存放来自官方库以外的自选路线文件。点“继续”打开专区，看看里面的管理工具。",
 un2H:"按地区分类整理",un2D:"这个“分类”面板按地图地区分好了组（支持只看有文件的分组）。拖入文件会直接放进当前分组。",
 un3H:"自定义文件列表",un3D:"添加进来的文件列在下面。每行都有查看说明、☆ 置顶收藏、载入使用、✎ 重命名、→ 移动地区和 🗑 删除。",
 unZipBase:"蒙德宝箱",
 unZipH:"把 .zip 直接拖进来",unZipD:"拿到外部路线包时，直接把 **.zip**（例如 **蒙德宝箱.zip**）拖到这里即可，无需解压，应用会自动解压并列在下面。",
 unRenH:"重命名方便区分（✎）",unRenD:"解压出来的文件有时只叫 **宝箱**，很容易混淆。点铅笔 **✎** 改成 **蒙德 - 宝箱**，一眼就能认出，不会影响原文件。",
 unRenOrig:"宝箱",unRenNew:"蒙德 - 宝箱",
 unMvH:"移动到对应地区（→）",unMvD:"改完名还在“其他”里？点 **→** 选择 **蒙德**，立刻就会移到对应地区。",
 u6next:"进入第 7 步",
 unDm1:"1. 晶蝶采集路线（示例）",unDm2:"2. 海岸隐藏宝箱（示例）",unDmNote:"当前非官方分区为空，先展示 2 行带收藏、重命名和移动按钮的示例，结束后自动清除。",
 th1H:"按喜好定制界面",th1D:"点这支画笔可以调出全部外观选项：深浅色模式、主题色、自定义壁纸、双列网格以及极致优化模式。",thGo:"预览几套风格",
 thWpH:"小建议：加一张背景图会更耐看",thWpD:"默认纯底看起来有点空。打开右上角**画笔 → 背景图片**选一张喜欢的图（还能调**模糊**和**暗度**），界面层次感会立刻上来。现在先帮你套一张示例图看看效果。",thWpOn:"示例已开启",thWpOff:"示例已关闭",thWpHide:"关闭示例图",thWpShow:"开启示例图",thWpNote:"仅作预览演示，引导结束后会自动恢复你原来的背景。",
 thBarH:"界面风格预览",thBarNote:"全部由应用自带的外观面板调出，喜欢哪套可直接保留。",thKeep:"保留并继续",thRevert:"恢复并继续",
 th0:"你的原版",th0d:"保持你原来的界面设置。",
 th1:"落日 · 网格",th1d:"暗紫底色 · 宽松双列网格 · 22px 圆角 · 暖琥珀强调色。",
 th2:"奶白 · 紧凑",th2d:"浅色米白纸感 · 紧凑列表 · 12px 圆角 · 白天清晰护眼。",
 th3:"极简 · 右侧网格",th3d:"纯白纸感 · 6px 硬朗紧凑网格 · 窄右侧栏 · 隐藏多余文字。",
 th4:"极致轻量",th4d:"单色极致优化 · 关闭所有模糊与动画 · 老电脑最省资源。",
 supH:"需要帮助或有疑问？",supD:"如果遇到文件损坏或应用报错，欢迎加入 **Discord** 获取支持。如果在使用文件时有疑问，请打开 **Website** 查看 **FAQ** 常见问答。",
 doneH:"全部搞定啦！",doneD:"你已经熟悉了关联 uni 文件夹、下载数据、一键使用、拖入 .zip 和自定义外观。现在可以放心地开始使用了。",doneGo:"开始使用",doneReplay:"再看一遍",
 exName:"名称",exMod:"修改日期",exType:"类型",exSize:"大小",exFolder:"文件夹",exJson:"JSON 文件",exItems:"{n} 个项目",exSel:"选中 1 个项目",exEmpty:"此文件夹为空。",
 dmTag:"示例",dmNote:"当前还没有下载文件，先展示 2 行示例方便演示，引导结束后会自动清除。",dmDropNote:"示例 .zip 解压后的效果预览，引导结束后会自动清除。",dm1:"1. 宝箱（示例）",dm2:"2. 仙灵（示例）",dmRd:"这是用于演示的示例 README。\n\n下载真实文件包后，作者会在这里写明前置任务、起始传送点与注意事项。\n\n关掉此窗口就可以试着点击“使用”了。"},
ja:{title:"Electro Cat へようこそ",sub:"初めてですか？1分ほどで uni フォルダの接続、データのダウンロード、ファイルの使い方を案内します。",
 go:"セットアップ案内を始める",later:"あとで",got:"わかった",next:"次へ",prev:"戻る",done:"完了",skip:"スキップ",of:"ステップ {a}/{b}",
 note:"ガイドは右下の ? ボタンからいつでも見直せます。",reopen:"使い方ガイド",endT:"基本の案内は完了です。右下の ? からいつでも見直せます。",
 p1:"使う言語を選んでください",p2:"Electro Cat は言語ごとにウェイポイントファイルを分けています。プレイ中の言語を選ぶと、UI・案内・これから自動ダウンロードするファイルもすべてその言語になります。",p3:"現在",p4:"このまま",p5:"タイルを押すとその言語へ切り替わり、そのままウェルカム画面へ進みます。",
 g1h:"まずは歯車ボタンから",g1d:"ランチャーの uni フォルダを指定します。ここを繋ぐと「使用」ボタンが使えるようになります。",
 g1w:"光っている歯車ボタンを押して設定を開きます。",g1scan:"PC 内の uni フォルダを探しています…",
 g1auto:"フォルダが自動で見つかりました。「完了」を押して次へ進みましょう。",
 g1ready:"フォルダが自動で見つかりました。「完了」を押して次へ進みましょう。",
 g1multi:"uni フォルダが複数見つかりました。使っている方を選んで「完了」を押してください。",
 g1none:"uni フォルダが見つかりませんでした。「別のフォルダを選択…」からランチャー内の uni フォルダを選んでください。",
 g1picked:"選択できました。「完了」を押して次へ進みましょう。",
 s1h:"データダウンロード",s1d:"必要なファイルはすべてここにあります。ダウンロード方法をかんたんに案内します。",
 s1w:"光っているダウンロードボタンを押して開きます。",
 s2langH:"まず言語を選びましょう",s2langD:"言語ごとにファイル一式が分かれているので、ダウンロード前にここでプレイ言語を選んでおきます。",
 s2aH:"まとめて一括ダウンロード",s2aD:"選んだ言語の全地域をまとめて入れたいときは、このカードの「すべてダウンロード」を押すだけで解凍から分類まで自動で終わります。",
 s2aDG:"GachaTool の全データを入れるなら、このカードの「すべてダウンロード」を押すだけで地域ごとに整理されます。",
 s2aDone:"すべて最新状態です。新しいデータが追加されると、ここにダウンロードボタンが戻ります。",
 s2gridH:"下の地域一覧から選ぶこともできます",s2gridD:"一括ではなく必要な地域だけ欲しい場合は、下の全地域一覧から選べます。",
 s2bH:"地域ごとに個別ダウンロード",s2bD:"特定の地域だけ入れるときは、左側の光っているチェック枠を押すと地域ごと選べます。地域名を押すと個別ファイルも選べます。",
 s2bDG:"必要な地域だけカードの光っているチェック枠を押して、下のバーからダウンロードできます。",
 s2chkH:"更新を確認",s2chkD:"新しいマップが増えたときや一覧を更新したいときは、このボタンで確認できます。",
 s2next:"ステップ 3 へ",s2free:"必要なファイルを自由にダウンロードしてください。{lang} の一式をまとめて入れておくと、あとで使うときに便利です。",s2dlWait:"ダウンロード中です。終わり次第、次のステップへ進みます。",s2dlDone:"ダウンロード完了です。右上の × でメイン画面に戻りましょう。",
 s2errH:"一覧を読み込めませんでした",s2errD:"一覧を取得できませんでした。通信状況を確認のうえ、「更新を確認」を押して再試行してください。",
 sbH:"左側の地域メニュー",sbD:"マップの各地域がここに並んでいます。一番下の「非公式」は自分で追加したファイル用です。地域ごとに色と一覧が変わり、クリックか ↑ ↓ キーで切り替えられます。",
 sbGo:"試してみる",
 m1h:"ファイルの種類で絞る",m1d:"統合・分割・ワープ・神の瞳など種類ごとのタブです。クリックか ← → キーですぐ切り替えられます。",
 m1hG:"バージョン・エリア・種類で絞る",m1dG:"バージョンやエリア、種類を選ぶと下の一覧がすぐ切り替わります。",
 m1dU:"自分で追加したファイルをグループ別に絞り込めます。",
 m2h:"検索と並び替え",m2d:"名前を入れて絞り込み、/ キーで検索欄へ直接移動できます。隣で並び順も変えられます。",
 m3h:"1行が1つのウェイポイントファイル",m3dRd:"左側にファイル名と収録ポイント数、右側に注意書きの README、ゲームへ読み込む「使用」、さらにピン留め・名前変更・削除ボタンが並んでいます。",
 m3d:"左側にファイル名と収録ポイント数、右側にゲームへ読み込む「使用」、さらにピン留め・名前変更・削除ボタンが並んでいます。",
 m3eH:"ファイル一覧はここに表示",m3eD:"データをダウンロードするか .zip / .json をドロップすると、README や「使用」ボタン付きの行として並びます。",
 mRdH:"使う前に必ず README を確認",mRdD:"このボタンは大事です。クエスト条件や開始位置など作者のメモが書かれています。今すぐ開いて確認してもそのまま続けられます。",
 u1H:"「使用」を押してみましょう",u1D:"左下に表示された uni フォルダのプレビューを見ながら、光っている「使用」を押すと waypoints.json が自動で貼り付けられます。",
 u1DNoRd:"README があるファイルは先に確認してください。左下のプレビューを見ながら「使用」を押すと uni フォルダへ書き込まれます。",
 u1W:"光っている「使用」を押して uni フォルダへ読み込みます。",
 u2H:"別の行の「使用」も押してみましょう",u2D:"左下のプレビューに waypoints.json が入りました。別の行の「使用」を押すと、自動で上書きされて旧ファイルがバックアップされる様子が見えます。",
 u2W:"光っている「使用」を押して左下プレビューの waypoints.json の変化を見てください。",
 uDoneH:"自由に試してみましょう",uDoneD:"「使用」を押すたびに uni 内の waypoints.json を自動更新し、前の版は _electrocat_backup に残します。好きなだけ試したら「ステップ 5 へ」を押してください。",
 uDone1D:"左下のプレビューの通り、waypoints.json が uni フォルダに入りました。準備ができたら「ステップ 5 へ」を押してください。",
 u4next:"ステップ 5 へ",
 dpWebHero:"ワープファイル庫 ",dpWebSub:"Electro Cat の Unicore・Antiaddict・Waku (原神) 用ワープファイル集。pxtk.08 制作、無料ダウンロード。",dpWebGo:"ファイル庫へ",dpWebFiles:"ファイル庫",dpWebGuide:"ガイド",dpWebDl:"DL",dpWebDlDone:"完了",dpWebStat:"16 セクション・693 ファイル · 15/12/2026 更新。",dpWebAll:"すべて表示 →",dpWebFSub:"下の地域を選んで .zip ファイルをダウンロードします。",
 dpIntroH:"Web から落としてドラッグ＆ドロップ",dpIntroD:"アプリ内のダウンロード機能が使えないときのために、Electro Cat 公式サイトから落としてアプリへ入れる手順を案内します。",
 dpTip1H:"1/4 · Web のファイル庫を開く",dpTip1D:"トップページからすぐ横の**ファイル庫へ**を押して地域一覧を開きます。",
 dpTip2H:"2/4 · 地域を選ぶ",dpTip2D:"必要な地域（例：**{reg}**）を選ぶとパック一覧が開きます。",
 dpTip3H:"3/4 · DL を押して .zip を保存",dpTip3D:"欲しいパックの **DL** を押すと **.zip** ファイルが保存されます。",
 dpTip4H:"4/4 · .zip のままアプリへドロップ",dpTip4D:"**ダウンロード**から **.zip**（**解凍せず**そのまま！）をつかんでアプリへドロップします。",
 dpDropAct:"ドロップを見る",
 dpZipOk:"✓ この .zip",dpFoldNo:"✕ 解凍しない",dpZipType:"ZIP ファイル",
 dpDoneH:"ドロップだけで完了",dpDoneD:"Web から落としたファイルは解凍せず .zip のままアプリへドラッグ＆ドロップするだけ。自動で分類して該当の地域へ移動します。",dpReplay:"もう一度見る",u5next:"ステップ 6 へ",
 un1H:"非公式ファイル",un1D:"公式ライブラリ外のルートをまとめて管理する専用エリアです。「次へ」を押して中を見てみましょう。",
 un2H:"地域カテゴリで整理",un2D:"このカテゴリ表で地域ごとに整理できます（ファイルあり絞り込み対応）。ドロップしたファイルは開いているカテゴリへ入ります。",
 un3H:"追加したファイル一覧",un3D:"追加したファイルは下に並びます。メモ閲覧、☆ ピン留め、使用、✎ 名前変更、→ 別地域への移動、🗑 削除が使えます。",
 unZipBase:"モンド宝箱",
 unZipH:".zip をここにドロップ",unZipD:"外部ルートも解凍せず **.zip**（例：**モンド宝箱.zip**）のままドロップするだけ。中のファイルが自動で下に追加されます。",
 unRenH:"見分けやすく名前変更（✎）",unRenD:"展開した中身が **宝箱** だけの名前だと迷いがちです。**✎** から **モンド - 宝箱** に変えておけば元ファイルを傷めず整理できます。",
 unRenOrig:"宝箱",unRenNew:"モンド - 宝箱",
 unMvH:"正しい地域へ移動（→）",unMvD:"まだ「その他」に入ったままなら **→** を押して **モンド** を選ぶだけで正しい地域へ移動できます。",
 u6next:"ステップ 7 へ",
 unDm1:"1. 晶蝶ルート（サンプル）",unDm2:"2. 海岸の隠し宝箱（サンプル）",unDmNote:"非公式が空のため、ピン・名前変更・移動ボタン付きのサンプル2件を表示しています。終了後に自動消去されます。",
 th1H:"見た目を好みにカスタム",th1D:"この筆ボタンからライト/ダーク切替、色、背景画像、2列グリッド表示、極限最適化まで自在に変えられます。",thGo:"サンプルを見る",
 thWpH:"ヒント：背景画像を入れるとぐっと映えます",thWpD:"標準のままだと少し寂しく見えます。右上の**筆ボタン → 背景画像**から好きな画像を選ぶと（**ぼかし**と**暗さ**も調整可能）、一気に雰囲気が出ます。サンプル画像で試してみました。",thWpOn:"サンプル表示中",thWpOff:"サンプルオフ",thWpHide:"サンプルを隠す",thWpShow:"サンプルを表示",thWpNote:"プレビュー用です。ガイド終了後に元の背景へ戻ります。",
 thBarH:"テーマサンプル一覧",thBarNote:"すべて標準のテーマ設定だけで作成。気に入ればそのまま適用できます。",thKeep:"このテーマで次へ",thRevert:"元に戻して次へ",
 th0:"現在の設定",th0d:"元のテーマ設定に戻します。",
 th1:"サンセット・グリッド",th1d:"ダークパープル・ゆったり2列グリッド・角丸22px・アンバー色。",
 th2:"クリーム・ライト",th2d:"明るいクリーム基調・コンパクト一覧・すっきり角丸12px。",
 th3:"ミニマル・右",th3d:"白紙ライト・角6pxコンパクトグリッド・細めの右サイドバー・簡潔表示。",
 th4:"極限軽量",th4d:"単色極限最適化・ブラーや動き全オフ・最軽量モード。",
 supH:"困ったときや疑問があるときは",supD:"ファイルの不具合やアプリのエラーが出たら **Discord** で相談してください。ファイルの使い方で分からないことがあれば **Website** の **FAQ** をチェックしてみてください。",
 doneH:"準備完了です！",doneD:"uni フォルダの連携、ダウンロード、適用、.zip のドラッグ＆ドロップ、テーマ設定まで一通り確認できました。あとは自由にアプリを楽しんでください。",doneGo:"アプリを使う",doneReplay:"もう一度見る",
 exName:"名前",exMod:"更新日時",exType:"種類",exSize:"サイズ",exFolder:"ファイル フォルダー",exJson:"JSON ファイル",exItems:"{n} 個の項目",exSel:"1 個の項目を選択",exEmpty:"このフォルダーは空です。",
 dmTag:"デモ",dmNote:"まだファイルが未ダウンロードのため、案内用にサンプル2件を表示しています。完了すると自動で消えます。",dmDropNote:"デモ .zip の展開プレビューです。ガイド終了後に自動で消えます。",dm1:"1. 宝箱（サンプル）",dm2:"2. 仙霊（サンプル）",dmRd:"これはガイド用のサンプル README です。\n\n実際のパックでは前提任務や開始ワープ地点、注意点などが書かれています。\n\nこの画面を閉じて「使用」ボタンを試してみましょう。"},
};
const REGH = {vi:"Chọn vùng đất",en:"Pick a region",ru:"Выбор региона",pt:"Escolha a região",zh:"选择地区",ja:"地域を選ぶ"};

/* ---------- tiện ích ---------- */
const LANG = () => (typeof S !== "undefined" && S.lang) || "vi";
const esc2 = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const T = s => esc2(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
const isAntiTool = () => typeof TOOL !== "undefined" && TOOL === "anti";
const appDirTool = () => (typeof TOOL !== "undefined" && TOOL === "waku") ? "waku" : "uni";
const curDirObj = () => isAntiTool() ? null : ((typeof DIRS !== "undefined" && DIRS[appDirTool()]) || (typeof UNI !== "undefined" ? UNI : null));
const ANTI_STR = {
  vi: {
    sub: "Lần đầu mở app hả? Để mình dẫn nhanh qua vài bước tải dữ liệu, bấm Dùng/Gộp bộ rồi Import thẳng vào Antiaddict nhé - mất tầm một phút thôi.",
    g1h: "Đang ở chế độ Antiaddict",
    g1d: "Nút này dùng để chuyển qua lại giữa các tool. Với **Antiaddict**, app sẽ tự tách file và copy sẵn đường dẫn vào clipboard để bạn dán thẳng vào tool. Tới bước 4 mình sẽ dẫn cả **file lẻ** lẫn **gộp bộ** nhé.",
    u1D: "Bắt đầu với **file lẻ**: bấm thử nút **Dùng** đang sáng để app tách file và copy sẵn đường dẫn thư mục vào clipboard.",
    u1DNoRd: "Nhớ đọc README nếu có nhé. Bắt đầu với **file lẻ**: bấm thử nút **Dùng** đang sáng để copy đường dẫn thư mục.",
    u1W: "Bấm nút Dùng đang sáng (file lẻ).",
    aaColH: "1/4 · Mở mục My Collections",
    aaColD: "Qua cửa sổ Antiaddict bên dưới: bấm vào tab **My Collections** đang sáng (hoặc bấm **Tiếp**) để mở danh sách bộ waypoint.",
    aaImpH: "2/4 · Bấm nút Import",
    aaImpD: "Bấm nút **Import** màu tím đang sáng để mở hộp thoại chọn thư mục **Select Folder**.",
    aaPasteH: "3/4 · Bấm Ctrl+V để dán đường dẫn",
    aaPasteD: "App **đã copy sẵn đường dẫn vào clipboard** rồi đó! Ở hộp thoại Windows **Select Folder** vừa hiện ra, hãy bấm phím **Ctrl+V** trên bàn phím để dán thẳng vào ô **Folder:** nhé.",
    aaSelH: "4/4 · Bấm Select Folder",
    aaSelD: "Đường dẫn đã nằm gọn trong ô **Folder:** rồi. Bấm **Select Folder** để Antiaddict nhập ngay bộ waypoint vào danh sách.",
    aaOk1H: "Nhập xong 1 file lẻ!",
    aaOk1D: "Thấy thẻ **1 set** vừa hiện ra trong Antiaddict chưa? Giờ mình qua thử cách **Gộp bộ** nhiều file cùng lúc nhé.",
    aaBdlBtn: "Thử Gộp bộ →",
    u2H: "Giờ thử cách Gộp bộ nhé",
    u2D: "Bấm nút **Gộp bộ** đang sáng trên thanh tìm kiếm để app gộp tất cả các bộ đang hiện vào 1 thư mục cha (mỗi bộ là 1 set) và copy sẵn đường dẫn.",
    u2W: "Bấm nút Gộp bộ đang sáng trên thanh tìm kiếm.",
    aaBImpH: "1/3 · Bấm Import lần nữa",
    aaBImpD: "Vẫn ở **My Collections**, bấm **Import** để mở hộp thoại chọn thư mục.",
    aaBPasteH: "2/3 · Bấm Ctrl+V dán đường dẫn Gộp bộ",
    aaBPasteD: "Đường dẫn thư mục cha **đã được copy sẵn vào clipboard**! Hãy bấm phím **Ctrl+V** trên bàn phím để dán vào ô **Folder:**.",
    aaBSelH: "3/3 · Bấm Select Folder",
    aaBSelD: "Bấm **Select Folder** — Antiaddict sẽ gom hết thành **1 collection** có nhiều set bên trong!",
    uDoneH: "Nắm gọn cả 2 cách rồi đó!",
    uDoneD: "Cần chạy lẻ thì bấm **Dùng**, cần cả cụm nhiều bộ thì bấm **Gộp bộ**, rồi vào Antiaddict **My Collections → Import → Ctrl+V → Select Folder**. Xem xong bấm **Sang bước 5** nhé.",
    uDone1D: "Giờ bạn cứ bấm thử **Dùng** hoặc **Gộp bộ** thoải mái xem khung Antiaddict cập nhật theo, xong thì bấm **Sang bước 5** nhé.",
    doneD: "Bạn đã nắm gọn cách tải file, Import file lẻ & Gộp bộ vào Antiaddict, kéo thả .zip và tùy biến giao diện rồi. Giờ mở game và trải nghiệm nhé.",
    aaSingleTag: "File lẻ",
    aaBundleTag: "Gộp bộ",
    aaNoCol: "Chưa có collection nào",
    aaNoColSub: "Bấm My Collections ở trên để bắt đầu",
    aaSet1: "1 set · {n} waypoints",
    aaSetN: "{s} sets · {n} waypoints",
    aaFootIdle: "Chọn nút đang sáng bên trên",
    aaFootCol: "Bấm tab My Collections",
    aaFootImp: "Bấm nút Import màu tím",
    aaFootPaste: "Đường dẫn đã copy vào clipboard — bấm phím Ctrl+V",
    aaFootSel: "Bấm Select Folder để nhập",
    aaFootDone: "✓ Đã nhập xong vào My Collections!",
  },
  en: {
    sub: "First time here? Let me walk you through downloading packs, using single files or Bundle, and importing straight into Antiaddict - takes about a minute.",
    g1h: "You're in Antiaddict mode",
    g1d: "Use this dropdown to switch tools anytime. For **Antiaddict**, Electro Cat automatically prepares your pack and copies its folder path to your clipboard. At Step 4 I'll walk you through both **single pack** and **Bundle**.",
    u1D: "Start with a **single pack**: click the highlighted **Use** button to split the file and copy its folder path to your clipboard.",
    u1DNoRd: "Check the README when available. Start with a **single pack**: click the highlighted **Use** button to copy its folder path.",
    u1W: "Click the highlighted Use button (single pack).",
    aaColH: "1/4 · Open My Collections",
    aaColD: "In the mini Antiaddict window below, click the glowing **My Collections** tab (or press **Next**) to open your collections.",
    aaImpH: "2/4 · Click Import",
    aaImpD: "Click the glowing purple **Import** button to open the **Select Folder** picker.",
    aaPasteH: "3/4 · Press Ctrl+V to paste path",
    aaPasteD: "The folder path is **already copied to your clipboard**! In the Windows **Select Folder** dialog below, press **Ctrl+V** on your keyboard to paste it into the **Folder:** box.",
    aaSelH: "4/4 · Click Select Folder",
    aaSelD: "Now click **Select Folder** — Antiaddict imports your pack right into the list.",
    aaOk1H: "Single pack imported!",
    aaOk1D: "See the **1 set** card inside Antiaddict? Next, let's try **Bundle** to import multiple packs at once.",
    aaBdlBtn: "Try Bundle →",
    u2H: "Now try Bundle",
    u2D: "Click the highlighted **Bundle** button on the toolbar to pack every visible row into one parent folder (each row becomes a set) and copy its path.",
    u2W: "Click the highlighted Bundle button on the toolbar.",
    aaBImpH: "1/3 · Click Import again",
    aaBImpD: "Still inside **My Collections**, click **Import** to open the folder picker.",
    aaBPasteH: "2/3 · Press Ctrl+V to paste Bundle path",
    aaBPasteD: "The bundled folder path is **already copied to your clipboard**! Press **Ctrl+V** on your keyboard to paste it into **Folder:**.",
    aaBSelH: "3/3 · Click Select Folder",
    aaBSelD: "Click **Select Folder** — Antiaddict imports everything as **1 collection** with multiple sets inside!",
    uDoneH: "You've got both flows!",
    uDoneD: "Use **Use** for a single pack or **Bundle** for multiple packs, then in Antiaddict: **My Collections → Import → Ctrl+V → Select Folder**. Ready? Click **Step 5**.",
    uDone1D: "Feel free to click **Use** or **Bundle** to watch the preview update, then click **Step 5**.",
    doneD: "You've covered downloading packs, single & Bundle imports into Antiaddict, dragging .zip files, and customizing the look. Enjoy!",
    aaSingleTag: "Single",
    aaBundleTag: "Bundle",
    aaNoCol: "No recent collections",
    aaNoColSub: "Click My Collections above to start",
    aaSet1: "1 set · {n} waypoints",
    aaSetN: "{s} sets · {n} waypoints",
    aaFootIdle: "Click the glowing button above",
    aaFootCol: "Click the My Collections tab",
    aaFootImp: "Click the purple Import button",
    aaFootPaste: "Copied to clipboard — press Ctrl+V on keyboard",
    aaFootSel: "Click Select Folder to import",
    aaFootDone: "✓ Imported into My Collections!",
  },
  ru: {
    sub: "Первый раз здесь? За минуту покажу, как скачать наборы, использовать одиночный файл или Объединить и импортировать прямо в Antiaddict.",
    g1h: "Вы в режиме Antiaddict",
    g1d: "Этой кнопкой можно в любой момент сменить инструмент. Для **Antiaddict** приложение само готовит файлы и копирует путь к папке в буфер обмена. На шаге 4 покажу **одиночный файл** и **объединённый набор**.",
    u1D: "Начнём с **одиночного файла**: нажмите **Применить**, чтобы скопировать путь к папке.",
    u1DNoRd: "Читайте README при наличии. Нажмите **Применить**, чтобы скопировать путь к папке.",
    u1W: "Нажмите «Применить» (одиночный файл).",
    aaColH: "1/4 · Откройте My Collections",
    aaColD: "В окне Antiaddict внизу нажмите вкладку **My Collections** (или **Далее**).",
    aaImpH: "2/4 · Нажмите Import",
    aaImpD: "Нажмите фиолетовую кнопку **Import**, чтобы открыть выбор папки.",
    aaPasteH: "3/4 · Нажмите Ctrl+V",
    aaPasteD: "Путь к папке **уже скопирован в буфер обмена**! В окне Windows **Select Folder** ниже нажмите **Ctrl+V** на клавиатуре, чтобы вставить его в поле **Folder:**.",
    aaSelH: "4/4 · Нажмите Select Folder",
    aaSelD: "Нажмите **Select Folder** — набор сразу появится в списке.",
    aaOk1H: "Одиночный набор добавлен!",
    aaOk1D: "Теперь попробуем **Объединить** сразу несколько наборов.",
    aaBdlBtn: "Попробовать Объединить →",
    u2H: "Теперь попробуйте Объединить",
    u2D: "Нажмите кнопку **Объединить** на панели поиска, чтобы собрать все видимые наборы в одну папку.",
    u2W: "Нажмите кнопку «Объединить».",
    aaBImpH: "1/3 · Снова нажмите Import",
    aaBImpD: "В **My Collections** нажмите **Import**.",
    aaBPasteH: "2/3 · Нажмите Ctrl+V (набор)",
    aaBPasteD: "Путь к объединённой папке **уже в буфере обмена**! Нажмите **Ctrl+V** на клавиатуре для вставки в поле **Folder:**.",
    aaBSelH: "3/3 · Нажмите Select Folder",
    aaBSelD: "Antiaddict импортирует всё как **1 collection** с несколькими sets!",
    uDoneH: "Оба способа готовы!",
    uDoneD: "Для одного набора — **Применить**, для нескольких — **Объединить**, затем в Antiaddict: **My Collections → Import → Ctrl+V → Select Folder**.",
    uDone1D: "Можете ещё покликать **Применить** / **Объединить** или перейти к шагу 5.",
    doneD: "Вы освоили загрузку, одиночный и групповой импорт в Antiaddict, .zip и настройку темы.",
    aaSingleTag: "1 файл",
    aaBundleTag: "Набор",
    aaNoCol: "Коллекций пока нет",
    aaNoColSub: "Нажмите My Collections выше",
    aaSet1: "1 set · {n} waypoints",
    aaSetN: "{s} sets · {n} waypoints",
    aaFootIdle: "Нажмите подсвеченную кнопку",
    aaFootCol: "Нажмите вкладку My Collections",
    aaFootImp: "Нажмите кнопку Import",
    aaFootPaste: "Путь в буфере — нажмите Ctrl+V",
    aaFootSel: "Нажмите Select Folder",
    aaFootDone: "✓ Импортировано в My Collections!",
  },
  pt: {
    sub: "Primeira vez por aqui? Em um minutinho te mostro como baixar pacotes, usar arquivo único ou Agrupar e importar direto no Antiaddict.",
    g1h: "Você está no modo Antiaddict",
    g1d: "Use este menu para trocar de ferramenta quando quiser. No **Antiaddict**, o app prepara os arquivos e copia o caminho da pasta para a área de transferência. No Passo 4 mostro **arquivo único** e **Agrupar**.",
    u1D: "Comece com **arquivo único**: clique em **Usar** para copiar o caminho da pasta.",
    u1DNoRd: "Leia o README se houver. Clique em **Usar** para copiar o caminho da pasta.",
    u1W: "Clique em Usar (arquivo único).",
    aaColH: "1/4 · Abra My Collections",
    aaColD: "Na janela do Antiaddict abaixo, clique na aba **My Collections** (ou **Próximo**).",
    aaImpH: "2/4 · Clique em Import",
    aaImpD: "Clique no botão roxo **Import** para abrir o seletor de pasta.",
    aaPasteH: "3/4 · Pressione Ctrl+V",
    aaPasteD: "O caminho **já foi copiado para a área de transferência**! Na janela do Windows **Select Folder** abaixo, pressione **Ctrl+V** no teclado para colar em **Folder:**.",
    aaSelH: "4/4 · Clique em Select Folder",
    aaSelD: "Clique em **Select Folder** — o pacote entra direto na lista.",
    aaOk1H: "Pacote único importado!",
    aaOk1D: "Agora vamos testar **Agrupar** vários pacotes de uma vez.",
    aaBdlBtn: "Testar Agrupar →",
    u2H: "Agora teste Agrupar",
    u2D: "Clique em **Agrupar** na barra de busca para juntar todos os pacotes visíveis em uma única pasta.",
    u2W: "Clique no botão Agrupar.",
    aaBImpH: "1/3 · Clique em Import de novo",
    aaBImpD: "Em **My Collections**, clique em **Import**.",
    aaBPasteH: "2/3 · Pressione Ctrl+V (Agrupar)",
    aaBPasteD: "O caminho da pasta agrupada **já está na área de transferência**! Pressione **Ctrl+V** no teclado para colar em **Folder:**.",
    aaBSelH: "3/3 · Clique em Select Folder",
    aaBSelD: "O Antiaddict importa tudo como **1 collection** com vários sets!",
    uDoneH: "Você dominou os 2 jeitos!",
    uDoneD: "Para um pacote use **Usar**, para vários use **Agrupar**, e no Antiaddict faça **My Collections → Import → Ctrl+V → Select Folder**.",
    uDone1D: "Clique à vontade em **Usar** / **Agrupar** ou avance para o Passo 5.",
    doneD: "Você já domina downloads, importação única e Agrupar no Antiaddict, .zip e temas!",
    aaSingleTag: "Único",
    aaBundleTag: "Agrupar",
    aaNoCol: "Nenhuma coleção ainda",
    aaNoColSub: "Clique em My Collections acima",
    aaSet1: "1 set · {n} waypoints",
    aaSetN: "{s} sets · {n} waypoints",
    aaFootIdle: "Clique no botão destacado",
    aaFootCol: "Clique em My Collections",
    aaFootImp: "Clique no botão Import",
    aaFootPaste: "Copiado — pressione Ctrl+V no teclado",
    aaFootSel: "Clique em Select Folder",
    aaFootDone: "✓ Importado em My Collections!",
  },
  zh: {
    sub: "第一次用吗？花一分钟带你快速走一遍下载数据、使用/打包并直接导入 Antiaddict 的流程。",
    g1h: "当前为 Antiaddict 模式",
    g1d: "点这个按钮可以随时切换工具。在 **Antiaddict** 模式下，应用会自动准备文件并把文件夹路径复制到剪贴板。第 4 步会分别演示**单个文件**和**打包**导入。",
    u1D: "先试**单个文件**：点击亮起的 **使用** 复制文件夹路径。",
    u1DNoRd: "有 README 记得先看。点击亮起的 **使用** 复制文件夹路径。",
    u1W: "点击亮起的“使用”（单个文件）。",
    aaColH: "1/4 · 打开 My Collections",
    aaColD: "在下方 Antiaddict 窗口中点击 **My Collections** 标签（或点 **下一步**）。",
    aaImpH: "2/4 · 点击 Import",
    aaImpD: "点击紫色的 **Import** 按钮打开文件夹选择窗口。",
    aaPasteH: "3/4 · 按 Ctrl+V 粘贴路径",
    aaPasteD: "路径**已自动复制到剪贴板**！在下方的 Windows **Select Folder** 窗口中，按键盘上的 **Ctrl+V** 粘贴到 **Folder:** 框里。",
    aaSelH: "4/4 · 点击 Select Folder",
    aaSelD: "点击 **Select Folder**，数据包就会立即导入列表。",
    aaOk1H: "单个文件已导入！",
    aaOk1D: "接下来试试 **打包** 一次导入多个数据包。",
    aaBdlBtn: "试试打包 →",
    u2H: "现在试试打包",
    u2D: "点击工具栏的 **打包** 按钮，把当前显示的所有包合并到一个文件夹并复制路径。",
    u2W: "点击亮起的“打包”按钮。",
    aaBImpH: "1/3 · 再次点击 Import",
    aaBImpD: "在 **My Collections** 中点击 **Import**。",
    aaBPasteH: "2/3 · 按 Ctrl+V 粘贴打包路径",
    aaBPasteD: "打包文件夹路径**已复制到剪贴板**！请按键盘 **Ctrl+V** 粘贴到 **Folder:** 框。",
    aaBSelH: "3/3 · 点击 Select Folder",
    aaBSelD: "Antiaddict 会把所有包合并成 **1 个 collection**（含多个 set）！",
    uDoneH: "两种方式都学会啦！",
    uDoneD: "单个用 **使用**，多个用 **打包**，然后在 Antiaddict：**My Collections → Import → Ctrl+V → Select Folder**。",
    uDone1D: "可以继续点击 **使用** / **打包** 预览，准备好后点 **进入第 5 步**。",
    doneD: "你已熟悉 Antiaddict 的下载、单个与打包导入、拖入 .zip 和主题自定义！",
    aaSingleTag: "单个",
    aaBundleTag: "打包",
    aaNoCol: "暂无集合",
    aaNoColSub: "点击上方 My Collections 开始",
    aaSet1: "1 set · {n} waypoints",
    aaSetN: "{s} sets · {n} waypoints",
    aaFootIdle: "点击上方高亮按钮",
    aaFootCol: "点击 My Collections 标签",
    aaFootImp: "点击 Import 按钮",
    aaFootPaste: "已复制到剪贴板 — 请按键盘 Ctrl+V",
    aaFootSel: "点击 Select Folder 导入",
    aaFootDone: "✓ 已导入 My Collections！",
  },
  ja: {
    sub: "初めてですか？1分ほどでデータのダウンロード、使用/まとめる、Antiaddict へのインポート方法を案内します。",
    g1h: "Antiaddict モードです",
    g1d: "このボタンでいつでもツールを切り替えられます。**Antiaddict** ではファイルを展開し、フォルダパスをクリップボードへ自動コピーします。ステップ 4 で **単体** と **まとめる** の両方を実演します。",
    u1D: "まずは **単体ファイル**：光っている **使用** を押してパスをコピーします。",
    u1DNoRd: "README があれば先に確認。**使用** を押してパスをコピーします。",
    u1W: "「使用」ボタンを押してください（単体）。",
    aaColH: "1/4 · My Collections を開く",
    aaColD: "下の Antiaddict ウィンドウで **My Collections** タブ（または **次へ**）を押します。",
    aaImpH: "2/4 · Import を押す",
    aaImpD: "紫の **Import** ボタンを押してフォルダ選択を開きます。",
    aaPasteH: "3/4 · Ctrl+V でパスを貼り付け",
    aaPasteD: "パスは**すでにクリップボードにコピー済み**です！下の Windows **Select Folder** ウィンドウで、キーボードの **Ctrl+V** を押して **Folder:** 欄に貼り付けてください。",
    aaSelH: "4/4 · Select Folder を押す",
    aaSelD: "**Select Folder** を押すとすぐリストに追加されます。",
    aaOk1H: "単体インポート完了！",
    aaOk1D: "次は **まとめる** で複数パックを一括インポートしてみましょう。",
    aaBdlBtn: "まとめるを試す →",
    u2H: "次は「まとめる」を試す",
    u2D: "ツールバーの **まとめる** を押すと表示中の全パックを 1 フォルダにまとめてパスをコピーします。",
    u2W: "「まとめる」ボタンを押してください。",
    aaBImpH: "1/3 · もう一度 Import",
    aaBImpD: "**My Collections** 内の **Import** を押します。",
    aaBPasteH: "2/3 · Ctrl+V でまとめパスを貼り付け",
    aaBPasteD: "まとめたフォルダのパスも**クリップボードにコピー済み**です！キーボードの **Ctrl+V** を押して **Folder:** 欄に貼り付けてください。",
    aaBSelH: "3/3 · Select Folder を押す",
    aaBSelD: "複数の set を含む **1 つの collection** としてまとめて追加されます！",
    uDoneH: "2 つの手順をマスター！",
    uDoneD: "単体は **使用**、一括は **まとめる** → Antiaddict で **My Collections → Import → Ctrl+V → Select Folder**。",
    uDone1D: "自由に **使用** / **まとめる** を試したら **ステップ 5 へ** を押してください。",
    doneD: "ダウンロード、単体・まとめインポート、.zip ドロップ、テーマ設定まで完了です！",
    aaSingleTag: "単体",
    aaBundleTag: "まとめ",
    aaNoCol: "コレクションなし",
    aaNoColSub: "上の My Collections を押して開始",
    aaSet1: "1 set · {n} waypoints",
    aaSetN: "{s} sets · {n} waypoints",
    aaFootIdle: "光っているボタンを押してください",
    aaFootCol: "My Collections タブを押す",
    aaFootImp: "紫の Import ボタンを押す",
    aaFootPaste: "コピー済み — キーボードで Ctrl+V",
    aaFootSel: "Select Folder を押す",
    aaFootDone: "✓ My Collections に追加完了！",
  },
};
const WAKU_L_CACHE = {}, ANTI_L_CACHE = {};
const L = () => {
  const lg = LANG(), base = STR[lg] || STR.vi;
  if (isAntiTool()) {
    if (ANTI_L_CACHE[lg]) return ANTI_L_CACHE[lg];
    const ov = ANTI_STR[lg] || ANTI_STR.vi;
    const o = Object.assign({}, base, ov);
    return (ANTI_L_CACHE[lg] = o);
  }
  if (appDirTool() !== "waku") return base;
  if (WAKU_L_CACHE[lg]) return WAKU_L_CACHE[lg];
  const o = {};
  for (const k in base) {
    const v = base[k];
    o[k] = typeof v === "string" && k !== "dpWebSub" && k !== "dpWebFSub" ? v.replace(/\buni\b/g, "teleports").replace(/\bUnicore\b/g, "Waku") : v;
  }
  const tl = typeof TOOL_L !== "undefined" && (TOOL_L[lg] || TOOL_L.vi);
  if (tl) {
    if (tl.wakuDesc) o.g1d = tl.wakuDesc;
    if (tl.wakuNone) o.g1none = tl.wakuNone;
  }
  return (WAKU_L_CACHE[lg] = o);
};
const vis = el => {
  if (!el || el.hidden) return false;
  const cs = getComputedStyle(el);
  if (cs.display === "none" || cs.visibility === "hidden" || +cs.opacity === 0) return false;
  const r = el.getBoundingClientRect();
  return r.width > 2 && r.height > 2;
};
const noMotion = () => { const R = document.documentElement; return R.dataset.motion === "off" || R.dataset.xo === "on" || matchMedia("(prefers-reduced-motion: reduce)").matches; };

/* ---------- tạm tắt hiệu ứng "dừng thời gian" khi đang chỉ dẫn ---------- */
let clkTour = 0, clkWelcome = 0, clkPick = 0, clkSaved = null;
function syncClock() {
  const R = document.documentElement, need = clkTour || clkWelcome || clkPick;
  if (need) { if (R.dataset.tstp !== "off") { clkSaved = R.dataset.tstp || ""; R.dataset.tstp = "off"; } }
  else if (clkSaved !== null) { if (clkSaved) R.dataset.tstp = clkSaved; else delete R.dataset.tstp; clkSaved = null; }
  if (clkTour) { if (R.dataset.tour !== "1") R.dataset.tour = "1"; }
  else if (R.dataset.tour) delete R.dataset.tour;
}

/* ---------- 1. cửa sổ chào mừng ---------- */
function welcomeBox() {
  let w = $("ecWelcome");
  if (!w) {
    w = document.createElement("div");
    w.className = "modal ecWelcome"; w.id = "ecWelcome";
    w.setAttribute("role", "dialog"); w.setAttribute("aria-modal", "true");
    w.hidden = true;
    w.addEventListener("click", e => { if (e.target === w && welcomeMode === "done") closeWelcome(); });
    document.body.appendChild(w);
  }
  return w;
}
let welcomeMode = "welcome";
function openWelcome() {
  welcomeMode = "welcome";
  const t = L(), w = welcomeBox();
  w.innerHTML = '<div class="mcard dcard wc">'
    + '<span class="wcava"><img src="img/ava-ec.jpg" alt="Electro Cat" draggable="false"></span>'
    + '<h2>' + esc2(t.title) + '</h2>'
    + '<p class="mute">' + esc2(t.sub) + '</p>'
    + '<div class="mact"><button type="button" class="btn" data-wlater>' + esc2(t.later) + '</button><button type="button" class="btn pri" data-wgo>' + esc2(t.go) + '</button></div>'
    + '<p class="wnote">' + esc2(t.note) + '</p></div>';
  clkWelcome = 1; syncClock();
  if (typeof ecOpen === "function") ecOpen(w);
  else { w.classList.remove("closing"); w.hidden = false; }
  setTimeout(() => { const b = w.querySelector("[data-wgo]"); if (b) b.focus(); }, 30);
}
function openDone() {
  welcomeMode = "done";
  const t = L(), w = welcomeBox();
  const hasSnezh = (typeof REGIONS !== "undefined" && Array.isArray(REGIONS)) ? REGIONS.some(r => r.id === "Snezhnaya") : !!document.querySelector('#regs .reg[data-r="Snezhnaya"]');
  const showCollabHint = LANG() === "vi" && !(typeof S !== "undefined" && S.collab) && hasSnezh;
  const collabBox = showCollabHint
    ? '<div class="wccol"><div class="wccol-l"><span class="wccol-avs" aria-hidden="true"><img src="img/ava-ec.jpg" alt=""><img src="img/ava-gt.jpg" alt=""></span>'
      + '<div class="wccol-tx"><b>' + esc2(t.colBoxH) + '</b><small>' + esc2(t.colBoxD) + '</small></div></div>'
      + '<button type="button" class="btn wccol-btn" data-wcollab>' + esc2(t.colBoxBtn) + '</button></div>'
    : '';
  w.innerHTML = '<div class="mcard dcard wc wcdone">'
    + '<div class="wcava-wrap"><span class="wcava"><img src="img/ava-ec.jpg" alt="Electro Cat" draggable="false"></span>'
    + '<span class="wcdone-ok" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l4 4L19 7"/></svg></span></div>'
    + '<h2>' + esc2(t.doneH) + '</h2>'
    + '<p class="mute">' + esc2(t.doneD) + '</p>'
    + collabBox
    + '<div class="mact"><button type="button" class="btn" data-wgo>' + esc2(t.doneReplay) + '</button><button type="button" class="btn pri" data-wdone>' + esc2(t.doneGo) + '</button></div>'
    + '<p class="wnote">' + esc2(t.note) + '</p></div>';
  clkWelcome = 1; syncClock();
  if (typeof ecOpen === "function") ecOpen(w);
  else { w.classList.remove("closing"); w.hidden = false; }
  setTimeout(() => { const b = w.querySelector("[data-wdone]"); if (b) b.focus(); }, 30);
}
function closeWelcome() {
  const w = $("ecWelcome");
  if (w) {
    if (typeof ecClose === "function") ecClose(w);
    else w.hidden = true;
  }
  clkWelcome = 0; syncClock();
}

/* ---------- 1c. màn chọn ngôn ngữ trước tab chào mừng ---------- */
let pickLock = 0, pickT = 0;
function pickBox() {
  let p = $("ecPick");
  if (!p) {
    p = document.createElement("div");
    p.className = "ecPick"; p.id = "ecPick";
    p.setAttribute("role", "dialog"); p.setAttribute("aria-modal", "true");
    p.hidden = true; document.body.appendChild(p);
  }
  return p;
}
function paintPick() {
  const t = L();
  const rows = Object.entries(LANGS).map(([k, v], i) =>
    '<button type="button" class="lprow' + (k === S.lang ? " on" : "") + '" data-l="' + k + '" style="--li:' + i + '">'
    + '<span class="lplc">' + esc2(k.toUpperCase()) + '</span><b>' + esc2(v) + '</b>'
    + '<small>' + esc2(REGH[k] || REGH.en) + '</small>'
    + (k === S.lang ? '<span class="ludet">' + esc2(t.p3) + '</span>' : '') + '</button>').join("");
  pickBox().innerHTML = '<div class="lpin"><div class="lphead"><span class="wcava lpava"><img src="img/ava-ec.jpg" alt="" draggable="false"></span>'
    + '<div><h2>' + esc2(t.p1) + '</h2><p class="mute">' + esc2(t.p2) + '</p></div></div>'
    + '<div class="lpgrid">' + rows + '</div>'
    + '<div class="lpfoot"><p class="mute">' + esc2(t.p5) + '</p>'
    + '<button type="button" class="btn" data-pkeep>' + esc2(t.p4) + ' \u00b7 ' + esc2(LANGS[S.lang] || S.lang) + '</button></div></div>';
}
function openPick() { pickLock = 0; paintPick(); clkPick = 1; syncClock(); pickBox().hidden = false; }
function endPick() {
  const p = $("ecPick");
  clearTimeout(pickT); pickT = 0;
  if (!p || p.hidden) return;
  try { if (LANGS[S.lang] && !S.collab) { lsSet("ecLang", S.lang); if (typeof API !== "undefined" && API && API.syncConfigSet) API.syncConfigSet({ lang: S.lang }); } } catch { }
  p.classList.add("out");
  clearTimeout(p._ot);
  p._ot = setTimeout(() => { p.hidden = true; p.classList.remove("out"); }, 200);
  clkPick = 0; syncClock();
  setTimeout(() => { const w = $("ecWelcome"); if (!w || w.hidden) openWelcome(); }, 210);
}

/* ---------- 2. hướng dẫn tương tác trực tiếp (8 bước: Cài đặt uni -> Kho tải -> Sidebar -> Giao diện & Dùng -> Kéo thả .zip -> Không Chính Thức -> Giao diện -> Hỗ trợ Discord & Website) ---------- */
const TOTAL_STEPS = 8;
let phase = "", el = null, timer = 0, stepT = 0, cardT = 0, subIdx = 0, mainPaused = false;
let gearManual = false, gearWaitReady = false, hidModal = false, dlSeenBusy = false, usedIdx1 = "", usedSingle = false, rdOpened = false, closingStaged = false, syncOpenAt = 0, syncReadyScheduled = false, syncDemoTick = null, syncDemoT = 0, syncDemoT2 = 0, syncExitAt = 0;
let uniPopState = null, demoActive = false, demoUsed = -1, demoMode = "off", dropTimers = [], dropTargetReg = "", dropStage = 0, dropBusy = false, dropCtx = null;
let unoffReturn = null, unoffWasCollapsed = null, unoffSimTimers = [], unoffSimStage = "", unoffSimRunning = false, themeSnap = null, themeIdx = 1, wpDemoOn = false, thBarSwapT = 0, activeVt = null;
let collabTaps = 0, collabTapAt = 0, collabTapT = 0, collabAutoRunning = false;
const isCollabPending = () => (typeof S !== "undefined" && !!S.collab) || !!document.getElementById("cintro") || !!document.documentElement.dataset.cin;
const DEMO_WP = "img/demo-bg.jpg";
let mbodyObs = null, syncObs = null, overlayObs = null;

const live = () => !!phase;
const isSetupOpen = () => {
  const m = $("modal");
  return !!m && !m.hidden && !m.classList.contains("closing") && !!m.querySelector(".unilist");
};
const isAnyModal = () => ["modal", "dlg", "news", "upd"].some(id => {
  const m = $(id); return !!m && !m.hidden;
});
const isSyncPresent = () => { const v = $("syncView"); return !!v && !v.hidden; };
const isSyncOpen = () => {
  const v = $("syncView");
  return !!v && !v.hidden && !v.classList.contains("closing");
};
const isSyncLoading = () => (typeof SYNC !== "undefined" && !!SYNC.loading) || !!document.querySelector("#syncView .syld");
const isSyncBusy = () => typeof SYNC !== "undefined" && !!SYNC.busy;

function ring() {
  let r = $("ecRing");
  if (!r) { r = document.createElement("div"); r.className = "ecRing"; r.id = "ecRing"; r.setAttribute("aria-hidden", "true"); document.body.appendChild(r); }
  return r;
}
function card() {
  let c = $("ecTour");
  if (!c) { c = document.createElement("div"); c.className = "ecTour"; c.id = "ecTour"; c.setAttribute("role", "dialog"); document.body.appendChild(c); }
  return c;
}
function waitPill() {
  let w = $("ecWait");
  if (!w) { w = document.createElement("div"); w.className = "ecWait"; w.id = "ecWait"; w.setAttribute("role", "status"); document.body.appendChild(w); }
  return w;
}
function uniPop() {
  let u = $("ecUniPop");
  if (!u) {
    u = document.createElement("div"); u.className = "ecUniPop"; u.id = "ecUniPop";
    u.setAttribute("role", "status"); u.hidden = true;
    document.body.appendChild(u);
  }
  return u;
}
const EX_FOLDER_SVG = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 5.2A1.7 1.7 0 0 1 3.7 3.5h4l1.5 1.8h7.1A1.7 1.7 0 0 1 18 7v7.8a1.7 1.7 0 0 1-1.7 1.7H3.7A1.7 1.7 0 0 1 2 14.8V5.2Z" fill="#dfa026"/><path d="M2 7.2h16v7.6a1.7 1.7 0 0 1-1.7 1.7H3.7A1.7 1.7 0 0 1 2 14.8V7.2Z" fill="#f3c959"/></svg>';
const EX_FILE_SVG = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4.8 2.2h6.8l3.6 3.6v11a1.2 1.2 0 0 1-1.2 1.2H4.8a1.2 1.2 0 0 1-1.2-1.2V3.4a1.2 1.2 0 0 1 1.2-1.2Z" fill="#eceef2" stroke="#9aa3b2" stroke-width="1"/><path d="M11.4 2.2v3.8h3.8" fill="#d3d9e2" stroke="#9aa3b2" stroke-width="1" stroke-linejoin="round"/><path d="M6.4 10h7.2M6.4 12.6h7.2M6.4 15.2h4.4" stroke="#8b95a6" stroke-width="1.15" stroke-linecap="round"/></svg>';
function fmtExDate(d) {
  const p = n => String(n).padStart(2, "0");
  return p(d.getDate()) + "/" + p(d.getMonth() + 1) + "/" + d.getFullYear() + " " + p(d.getHours()) + ":" + p(d.getMinutes()) + ":" + p(d.getSeconds());
}
function readUseInfo(btn, idxStr) {
  const idx = Number(idxStr);
  if (demoActive && Number.isFinite(idx)) {
    const t = L();
    return { name: idx === 1 ? t.dm2 : t.dm1, points: idx === 1 ? 99 : 263 };
  }
  if (typeof CUR !== "undefined" && Array.isArray(CUR) && Number.isFinite(idx) && CUR[idx]) {
    const f = CUR[idx];
    return { name: String(f.name || f.file || "waypoints"), points: f.points != null ? f.points : null };
  }
  const row = btn && btn.closest ? btn.closest(".row") : null;
  const nm = row && row.querySelector(".fn") ? row.querySelector(".fn").textContent.trim() : "waypoints";
  return { name: nm || "waypoints", points: null };
}
let aaStage = "", aaMode = "single", aaInfo = null;
function readAaBundleInfo() {
  const list = (typeof CUR !== "undefined" && Array.isArray(CUR)) ? CUR.filter(f => f && f.points != null) : [];
  if (list.length) {
    const sets = list.length;
    const points = list.reduce((a, f) => a + Number(f.points || 0), 0);
    const items = list.slice(0, 3).map(f => ({ name: String(f.name || f.file || "Set"), points: Number(f.points || 0) }));
    const reg = (typeof rname === "function" ? rname() : "Region");
    const kind = (typeof kindText === "function" && typeof S !== "undefined" ? kindText(S.region, S.kind) : "Split");
    return { name: reg + " - " + kind, sets, points, items };
  }
  const t = L();
  return { name: "Mondstadt - Split", sets: 2, points: 362, items: [{ name: t.dm1, points: 263 }, { name: t.dm2, points: 99 }] };
}
function renderAaPop(animate = true) {
  const u = uniPop(), t = L();
  u.classList.remove("dlmode", "wkmode");
  u.classList.add("aamode");
  const info = aaInfo || { name: t.dm1, sets: 1, points: 263, items: [{ name: t.dm1, points: 263 }] };
  const safeNm = String(info.name || "Pack").replace(/[<>:"/\\|?*]/g, "_").trim();
  const pastePath = "%TEMP%\\electrocat-aa\\" + safeNm;
  const inCol = aaStage !== "col" && aaStage !== "";
  const isIdle = !aaStage;
  const setsCount = info.sets > 1 ? (info.sets + " sets") : "1 set";
  const wpsCount = info.points + " waypoints";

  const IC = {
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-6 8-6s8 2 8 6"/></svg>',
    globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 4 5.8 4 9s-1.5 6.3-4 9c-2.5-2.7-4-5.8-4-9s1.5-6.3 4-9Z"/></svg>',
    pad: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3" y="7" width="18" height="10" rx="3"/><path d="M7 12h4M9 10v4M16 11h.01M18 13h.01" stroke-linecap="round"/></svg>',
    cmd: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9 9H6a3 3 0 1 1 3-3v12a3 3 0 1 1-3-3h12a3 3 0 1 1-3 3V6a3 3 0 1 1 3 3h-3Z"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11Z"/><circle cx="12" cy="10" r="2.5"/></svg>',
    gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" stroke-linecap="round"/></svg>',
    key: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="8" cy="15" r="4"/><path d="M11 12l8-8M16 7l2 2"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M3 11 12 4l9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></svg>',
    compass: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="12" r="9"/><path d="m16 8-2.5 5.5L8 16l2.5-5.5Z" stroke-linejoin="round"/></svg>',
    file: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/></svg>',
    drive: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 13h16v6H4z"/><path d="M6 13l2-7h8l2 7"/><circle cx="8" cy="16" r=".8" fill="currentColor"/></svg>',
  };

  let bodyHtml = "";
  if (isIdle || aaStage === "col") {
    bodyHtml = '<div class="ecaa-empty"><div><b style="color:#e5e6f2;display:block;margin-bottom:2px">' + esc2(t.aaNoCol || "No recent collections") + '</b>' + esc2(t.aaNoColSub || "") + '</div></div>';
  } else if (aaStage === "imp") {
    bodyHtml = '<div class="ecaa-act"><button type="button" class="ecaa-btn">+ Create</button>'
      + '<button type="button" class="ecaa-btn pri hot" data-aa-act="imp">Import</button></div>'
      + '<div class="ecaa-empty">' + esc2(t.aaFootImp || "Click Import") + '</div>';
  } else if (aaStage === "paste" || aaStage === "sel") {
    const pasted = aaStage === "sel";
    bodyHtml = '<div class="ecaa-wdlg">'
      + '<div class="ecaa-wbar"><span>Select Folder</span><span style="opacity:.6">×</span></div>'
      + '<div class="ecaa-waddr"><span>← → ↑</span><span>This PC › Documents</span></div>'
      + '<div class="ecaa-wbody">'
      + '<div class="ecaa-wside"><span>Desktop</span><span>Downloads</span><span class="on">Documents</span><span>Pictures</span></div>'
      + '<div class="ecaa-wmain">' + (pasted ? esc2(t.aaFootSel || "Click Select Folder") : '<span class="ecaa-wkbd">Ctrl + V</span>') + '</div>'
      + '</div>'
      + '<div class="ecaa-wfoot">'
      + '<div class="ecaa-wrow"><label>Folder:</label><div class="ecaa-winp' + (pasted ? '' : ' hot') + '">' + esc2(pasted ? pastePath : "Press Ctrl+V…") + '</div></div>'
      + '<div class="ecaa-dlg-act"><button type="button" class="ecaa-btn' + (pasted ? ' pri hot" data-aa-act="sel' : '') + '">Select Folder</button><span class="ecaa-btn" style="opacity:.65">Cancel</span></div>'
      + '</div></div>';
  } else {
    const subRows = (info.items || []).slice(0, 3).map(it =>
      '<div class="ecaa-set"><span>' + esc2(it.name) + '</span><span>' + esc2(it.points) + ' pts</span></div>'
    ).join("");
    bodyHtml = '<div class="ecaa-card">'
      + '<div class="ecaa-card-hd"><b>' + IC.drive + esc2(info.name) + '</b><span>' + esc2(setsCount) + '</span></div>'
      + '<div class="ecaa-card-sub"><em>Imported waypoint set!</em><span>' + esc2(wpsCount) + '</span></div>'
      + (subRows && info.sets > 1 ? '<div class="ecaa-sets">' + subRows + '</div>' : '')
      + '</div>';
  }

  const footTxt = aaStage === "col" ? t.aaFootCol
    : aaStage === "imp" ? t.aaFootImp
    : aaStage === "paste" ? t.aaFootPaste
    : aaStage === "sel" ? t.aaFootSel
    : aaStage === "done" ? t.aaFootDone
    : t.aaFootIdle;

  u.innerHTML = '<div class="ecaa-shell">'
    + '<div class="ecaa-rail"><img src="img/tool-anti.png" alt="">'
    + '<div class="ecaa-ric">' + IC.user + '</div>'
    + '<div class="ecaa-ric">' + IC.globe + '</div>'
    + '<div class="ecaa-ric">' + IC.pad + '</div>'
    + '<div class="ecaa-ric">' + IC.cmd + '</div>'
    + '<div class="ecaa-ric on" title="Waypoints">' + IC.pin + '</div>'
    + '<div class="ecaa-ric">' + IC.gear + '</div>'
    + '<div class="ecaa-ric bot">' + IC.key + '</div>'
    + '</div>'
    + '<div class="ecaa-main">'
    + '<div class="ecaa-top"><b>Waypoints</b><div class="ecaa-tbtns" aria-hidden="true"><span class="ecaa-tbtn">' + IC.search + 'Search</span><span class="ecaa-tbtn save">Save</span></div></div>'
    + '<div class="ecaa-panel">'
    + '<div class="ecaa-crumb">' + IC.home + '<span>Home</span></div>'
    + '<div class="ecaa-tabs">'
    + '<div class="ecaa-tab">' + IC.gear + '<span>Settings</span></div>'
    + '<div class="ecaa-tab">' + IC.compass + '<span>Browse</span></div>'
    + '<button type="button" class="ecaa-tab' + (inCol ? ' on' : '') + (aaStage === "col" ? ' hot" data-aa-act="col' : '') + '">' + IC.file + '<span>My Collections</span></button>'
    + '</div>'
    + '<div class="ecaa-body">' + bodyHtml + '</div>'
    + '</div>'
    + '<div class="ecaa-foot"><span class="' + (aaStage === "done" ? 'ok' : '') + '">' + esc2(footTxt || "") + '</span></div>'
    + '</div></div>';
  fade(u, true);
  if (animate && !noMotion()) {
    u.classList.remove("pasting");
    void u.offsetWidth;
    u.classList.add("pasting");
    clearTimeout(u._pt);
    u._pt = setTimeout(() => u.classList.remove("pasting"), 520);
  }
}
function enterAaStep(mode, stage) {
  clearTimeout(stepT); showWait("");
  aaMode = mode; aaStage = stage;
  phase = mode === "bundle" ? "aaFlow2" : "aaFlow1";
  mainPaused = false; el = null;
  ringShow(false, false);
  renderAaPop(true);
  const t = L();
  const isB = mode === "bundle";
  let h, d, actAttr = "data-aanext", actLabel = t.next, dotIdx = 0, dotTot = isB ? 3 : 4;
  if (!isB) {
    if (stage === "col") { h = t.aaColH; d = t.aaColD; dotIdx = 0; }
    else if (stage === "imp") { h = t.aaImpH; d = t.aaImpD; dotIdx = 1; }
    else if (stage === "paste") { h = t.aaPasteH; d = t.aaPasteD; dotIdx = 2; }
    else if (stage === "sel") { h = t.aaSelH; d = t.aaSelD; dotIdx = 3; }
    else { h = t.aaOk1H; d = t.aaOk1D; dotIdx = 3; actLabel = t.aaBdlBtn || t.next; }
  } else {
    if (stage === "imp") { h = t.aaBImpH; d = t.aaBImpD; dotIdx = 0; }
    else if (stage === "paste") { h = t.aaBPasteH; d = t.aaBPasteD; dotIdx = 1; }
    else if (stage === "sel") { h = t.aaBSelH; d = t.aaBSelD; dotIdx = 2; }
    else { enterUseDone(false); return; }
  }
  dockCard({
    step: t.of.replace("{a}", 4).replace("{b}", TOTAL_STEPS),
    h, d, chip: "",
    dots: { idx: dotIdx, total: dotTot },
    prev: false, actAttr, actLabel,
  });
}
function advanceAaStep() {
  if (aaMode === "single") {
    if (aaStage === "col") enterAaStep("single", "imp");
    else if (aaStage === "imp") enterAaStep("single", "paste");
    else if (aaStage === "paste") enterAaStep("single", "sel");
    else if (aaStage === "sel") enterAaStep("single", "done");
    else {
      const bdl = $("aaBundle");
      if (bdl && vis(bdl)) enterUseIntro2(bdl, false);
      else { aaInfo = readAaBundleInfo(); enterAaStep("bundle", "imp"); }
    }
  } else {
    if (aaStage === "imp") enterAaStep("bundle", "paste");
    else if (aaStage === "paste") enterAaStep("bundle", "sel");
    else enterUseDone(false);
  }
}
let wkPendingReload = false, wkLastInfo = null;
function renderWakuPop(info, isReplace, animate = true, fromReload = false) {
  const u = uniPop(), isVi = LANG() === "vi";
  u.classList.remove("dlmode", "aamode");
  u.classList.add("wkmode");
  const isEmpty = !info || info.empty;
  if (isEmpty) { wkPendingReload = false; wkLastInfo = null; }
  else if (!fromReload) { wkPendingReload = true; wkLastInfo = info; }
  const pts = !isEmpty && info && info.points != null ? Number(info.points) : 0;
  const nm = !isEmpty && info && info.name ? String(info.name) : "waypoints";
  const dObj = curDirObj();
  const dirRaw = (dObj && dObj.dir) ? String(dObj.dir) : "C:\\WakuLauncher\\teleports";
  uniPopState = isEmpty ? { empty: true } : { name: nm, points: pts, kbNum: Math.max(1, Math.round(pts * 0.085)), time: (info && info.time) || fmtExDate(new Date()), bakTime: (info && info.time) || fmtExDate(new Date()), isReplace: !!isReplace };
  const loaded = !isEmpty && !wkPendingReload;
  const IC = {
    gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" stroke-linecap="round"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M15 4l5 5-4 2-3 3v4l-3-3-4 4 4-4-3-3h4l3-3 2-4Z"/></svg>',
    eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M6.5 6.8C4.4 8.2 3 10 3 12c1.8 4 5.5 6.5 9 6.5 1.8 0 3.5-.6 5-1.6M9.9 5.6c.7-.1 1.4-.1 2.1-.1 3.5 0 7.2 2.5 9 6.5-.5 1.2-1.3 2.3-2.2 3.2"/></svg>',
  };
  const nav = [
    [isVi ? "Trang chủ" : "Home", false],
    [isVi ? "Người chơi" : "Player", false],
    [isVi ? "Chiến đấu" : "Combat", false],
    [isVi ? "Thế giới" : "World", false],
    ["ESP", false],
    [isVi ? "Dịch chuyển" : "Teleport", true],
    [isVi ? "Hiển thị" : "Visual", false],
    [isVi ? "Bản đồ" : "Map", false],
  ].map(([lb, on]) => '<div class="ecwk-nav' + (on ? ' on' : '') + '">' + esc2(lb) + '</div>').join("");
  const toastHtml = loaded ? '<div class="ecwk-toast"><i>✓</i><span>' + esc2(isVi ? ("Đã nạp lộ trình: waypoints (" + pts + " điểm)") : ("Route loaded: waypoints (" + pts + " pts)")) + '</span></div>' : "";
  const listHtml = !loaded
    ? '<div class="ecwk-empty">' + esc2(wkPendingReload ? (isVi ? "Bấm \"Nạp lộ trình\" bên trái để nạp file mới" : "Click \"Load route\" on the left") : (isVi ? "Chưa có điểm TP" : "No TP points")) + '</div>'
    : [1, 2, 3, 4].map(i =>
        '<div class="ecwk-item' + (i === 1 ? ' on' : '') + '"><div><b>#' + i + ' (' + (264 + i) + ') ' + esc2(nm) + '</b><small>' + (1417 - i * 149) + ', ' + (318 - i * 59) + ', ' + (-1968 + i * 285) + '</small></div>'
        + '<span class="ecwk-ib"><i class="skip">' + (isVi ? "Chưa" : "Skip") + '</i><em>TP</em></span></div>'
      ).join("");
  const parts = dirRaw.split(/[\\/]+/).filter(Boolean);
  const tabName = parts[parts.length - 1] || "teleports";
  const rawSegs = parts.length ? parts : ["C:", "WakuLauncher", "teleports"];
  const shownSegs = rawSegs.length > 4 ? [rawSegs[0], "…", ...rawSegs.slice(-2)] : rawSegs;
  const exCrumbs = shownSegs.map((seg, i, arr) => (i > 0 ? "<i>›</i>" : "") + (i === arr.length - 1 ? "<b>" + esc2(seg) + "</b>" : "<span>" + esc2(seg) + "</span>")).join("");
  const kbNum = Math.max(1, Math.round(pts * 0.085));
  const nowStr = (info && info.time) || fmtExDate(new Date());
  const exRows = isEmpty
    ? '<div class="ecwk-exemp">' + esc2(isVi ? "Chưa có waypoints.json" : "No waypoints.json yet") + '</div>'
    : '<div class="ecwk-exrow"><span>📁 _electrocat_backup</span><em>' + esc2(isVi ? "Thư mục" : "Folder") + '</em></div>'
      + '<div class="ecwk-exrow hot"><span>📄 waypoints.json</span><em>' + kbNum + ' KB</em></div>'
      + '<div class="ecwk-exmeta">' + esc2(nowStr) + '</div>';
  const expHtml = '<div class="ecwk-exp">'
    + '<div class="ecwk-exbar"><span>📁 ' + esc2(tabName) + '</span><i style="opacity:.55">×</i></div>'
    + '<div class="ecwk-exaddr" title="' + esc2(dirRaw) + '">' + exCrumbs + '</div>'
    + '<div class="ecwk-exhd"><span>Name</span><span>Size</span></div>'
    + '<div class="ecwk-exbd">' + exRows + '</div>'
    + '<div class="ecwk-exft">' + (isEmpty ? (isVi ? "0 mục" : "0 items") : (isVi ? "2 mục · " + kbNum + " KB" : "2 items · " + kbNum + " KB")) + '</div>'
    + '</div>';
  u.innerHTML = '<div class="ecwk-duo">' + expHtml + '<div class="ecwk-shell">'
    + '<div class="ecwk-hd"><div class="ecwk-brand"><img src="img/tool-waku.png" alt=""><b>WAKU</b><span class="al">ALPHA</span><span class="vr">v1.7.1</span></div>'
    + '<div class="ecwk-hdr"><span class="ecwk-uid" title="' + esc2(dirRaw) + '">' + (isVi ? "Hồ sơ" : "Profile") + ': •••••••• <i>▾</i></span>'
    + '<span class="ecwk-wico">' + IC.gear + '</span><span class="ecwk-wico">' + IC.pin + '</span><span class="ecwk-wico">' + IC.eye + '</span></div></div>'
    + '<div class="ecwk-bd">'
    + '<div class="ecwk-side">' + nav + '<div class="ecwk-stat"><small>' + (isVi ? "TRẠNG THÁI" : "STATUS") + '</small><b>' + (isVi ? "Đang chơi" : "In game") + '</b></div></div>'
    + '<div class="ecwk-wrap">' + toastHtml
    + '<div class="ecwk-wh"><b>' + (isVi ? "Dịch chuyển tuỳ chỉnh" : "Custom Teleport") + '</b><span>' + (loaded ? "1 / " + pts : "0 / 0") + '</span></div>'
    + '<div class="ecwk-main">'
    + '<div class="ecwk-col ecwk-ctl">'
    + '<div class="ecwk-selrow"><div class="ecwk-sel">waypoints<span>▾</span></div><button type="button" class="ecwk-sm" data-wk-reload="1">' + (isVi ? "Tải lại" : "Reload") + '</button></div>'
    + '<div class="ecwk-acts"><span>' + (isVi ? "Nhập JSON" : "Import JSON") + '</span><span>' + (isVi ? "Nhập thư mục" : "Import folder") + '</span><span>' + (isVi ? "Mở thư mục" : "Open folder") + '</span></div>'
    + '<div class="ecwk-cur">' + (loaded ? ('<b>1 / ' + pts + '</b> · ' + esc2(nm)) : (wkPendingReload ? (isVi ? "File mới sẵn sàng…" : "New file ready…") : (isVi ? "Chưa nạp lộ trình" : "No route loaded"))) + '</div>'
    + '<div class="ecwk-r3"><button type="button" class="ecwk-load' + (wkPendingReload ? " hot" : "") + '" data-wk-reload="1">' + (isVi ? "Nạp lộ trình" : "Load route") + '</button><span>' + (isVi ? "Sắp xếp" : "Sort") + '</span><span>' + (isVi ? "Xoá lộ trình" : "Clear") + '</span></div>'
    + '<div class="ecwk-play"><kbd>U</kbd><span>' + (isVi ? "Trước" : "Prev") + '</span><kbd>R</kbd><span>' + (isVi ? "TP hiện tại" : "TP now") + '</span><kbd>I</kbd><span class="' + (loaded ? "on" : "") + '">' + (isVi ? "Tiếp theo" : "Next") + '</span></div>'
    + '<div class="ecwk-tog"><span>' + (isVi ? "Tự động dịch chuyển" : "Auto teleport") + '</span><i class="' + (loaded ? "on" : "") + '"></i></div>'
    + '</div>'
    + '<div class="ecwk-col ecwk-lst">'
    + '<div class="ecwk-ch"><b>' + (isVi ? "Danh sách điểm TP" : "TP Points") + '</b><div class="ecwk-chp"><em>' + (isVi ? "Chưa nhặt" : "Uncollected") + '</em><span>' + (loaded ? "0 / " + pts : "0 / 0") + '</span></div></div>'
    + '<div class="ecwk-items">' + listHtml + '</div>'
    + '</div></div></div></div></div></div>';
  fade(u, true);
  if (animate && !noMotion()) {
    u.classList.remove("pasting");
    void u.offsetWidth;
    u.classList.add("pasting");
    clearTimeout(u._pt);
    u._pt = setTimeout(() => u.classList.remove("pasting"), 520);
  }
}
function renderUniSideBySide(info, isReplace, animate = true, fromReload = false) {
  const u = uniPop(), t = L(), isVi = LANG() === "vi";
  u.classList.remove("dlmode", "aamode", "wkmode");
  u.classList.add("unimode");
  const isEmpty = !info || info.empty;
  if (isEmpty) { wkPendingReload = false; wkLastInfo = null; }
  else if (!fromReload) { wkPendingReload = true; wkLastInfo = info; }
  const loaded = !isEmpty && !wkPendingReload;
  const dObj = curDirObj();
  const dirRaw = (dObj && dObj.dir) ? String(dObj.dir) : "C:\\uni";
  const target = (dObj && dObj.target) ? String(dObj.target) : "waypoints.json";
  const parts = dirRaw.split(/[\\/]+/).filter(Boolean);
  const tabName = parts[parts.length - 1] || "uni";
  const rawSegs = parts.length ? parts : ["C:", "uni"];
  const shownSegs = rawSegs.length > 4 ? [rawSegs[0], "…", ...rawSegs.slice(-2)] : rawSegs;
  const exCrumbs = shownSegs.map((seg, i, arr) => (i > 0 ? "<i>›</i>" : "") + (i === arr.length - 1 ? "<b>" + esc2(seg) + "</b>" : "<span>" + esc2(seg) + "</span>")).join("");
  const nowStr = (info && info.time) || fmtExDate(new Date());
  const pts = !isEmpty && info && info.points != null ? Number(info.points) : 0;
  const nm = !isEmpty && info && info.name ? String(info.name) : target;
  const kbNum = pts > 0 ? Math.max(1, Math.round(pts * 0.085)) : (8 + (nm.length * 3) % 24);
  const prevBakTime = (uniPopState && uniPopState.bakTime) || nowStr;
  const bakTime = isReplace ? nowStr : prevBakTime;
  uniPopState = isEmpty ? { empty: true } : { name: nm, points: pts, kbNum, time: nowStr, bakTime, isReplace: !!isReplace };
  const exRows = isEmpty
    ? '<div class="ecwk-exemp">' + esc2(t.exEmpty) + '</div>'
    : '<div class="ecwk-exrow"><span>📁 _electrocat_backup</span><em>' + esc2(t.exFolder) + '</em></div>'
      + '<div class="ecwk-exrow uni"><span>📄 ' + esc2(target) + '</span><em>' + kbNum + ' KB</em></div>'
      + '<div class="ecwk-exmeta">' + esc2(nowStr) + '</div>';
  const expHtml = '<div class="ecwk-exp">'
    + '<div class="ecwk-exbar"><span>📁 ' + esc2(tabName) + '</span><i style="opacity:.55">×</i></div>'
    + '<div class="ecwk-exaddr" title="' + esc2(dirRaw) + '">' + exCrumbs + '</div>'
    + '<div class="ecwk-exhd"><span>Name</span><span>Size</span></div>'
    + '<div class="ecwk-exbd">' + exRows + '</div>'
    + '<div class="ecwk-exft">' + (isEmpty ? esc2(t.exItems.replace("{n}", 0)) : esc2(t.exItems.replace("{n}", 2) + " · " + kbNum + " KB")) + '</div>'
    + '</div>';
  const uRows = !loaded
    ? '<div class="ecwk-empty">' + esc2(wkPendingReload ? (isVi ? "Bấm Load Items để nạp file mới" : "Click Load Items to load") : (isVi ? "Chưa có waypoint" : "No items loaded")) + '</div>'
    : ['(1) ' + nm, '(2) Wiii - ' + nm, '(3) ' + nm, '(4) ' + nm].map((lb, i) =>
        '<div class="ecun-row' + (i === 0 ? ' on' : '') + '"><b>' + (i === 0 ? '✓ ' : '') + esc2(lb) + '</b></div>'
      ).join("");
  const UIC = {
    eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11Z"/><circle cx="12" cy="10" r="2.5"/></svg>',
    sword: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="m14.5 17.5 3 3M4 20l4-4M14 4l6 6-9.5 9.5L4.5 13.5 14 4Z"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M5 20c0-4 3.1-6 7-6s7 2 7 6"/></svg>',
    bolt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z"/></svg>',
    tp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="7" r="3"/><path d="M7 20l2-7h6l2 7M9 13l-2 2M15 13l2 2"/></svg>',
    puzzle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M10 3a2 2 0 1 1 4 0v2h4v4h-2a2 2 0 1 0 0 4h2v4h-4v2a2 2 0 1 1-4 0v-2H6v-4h2a2 2 0 1 0 0-4H6V5h4V3Z"/></svg>',
    pad: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><rect x="3" y="7" width="18" height="10" rx="3"/><path d="M7 12h4M9 10v4M16 11h.01M18 13h.01" stroke-linecap="round"/></svg>',
    folder: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M3 7h6l2 2h10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>',
    gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" stroke-linecap="round"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    pts: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M12 3l7 15-7 3-7-3L12 3Z"/></svg>',
    chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="m6 9 6 6 6-6"/></svg>',
    rchev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m9 6 6 6-6 6"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01" stroke-linecap="round"/></svg>',
  };
  const sideNav = [
    [UIC.eye, 'Visuals', false, false],
    [UIC.pin, 'Map', false, false],
    [UIC.sword, 'Combat', false, false],
    [UIC.user, 'Player', false, false],
    [UIC.bolt, 'Automation', false, true],
    [UIC.tp, 'Teleports', true, false],
    [UIC.puzzle, 'Puzzles', false, false],
    [UIC.pad, 'Utility', false, false],
  ].map(([ic, lb, on, sub]) => '<span' + (on ? ' class="on"' : '') + '>' + (sub ? '<em class="sc">' + UIC.rchev + '</em>' : '') + ic + '<i>' + lb + '</i></span>').join("");
  const uniHtml = '<div class="ecun-shell">'
    + '<div class="ecun-side">'
    + '<div class="ecun-br"><img src="img/tool-uni.png" alt=""><b>UNICORE</b></div>'
    + '<div class="ecun-nav">' + sideNav + '</div></div>'
    + '<div class="ecun-main">'
    + '<div class="ecun-hd"><div class="ecun-cfg">' + UIC.folder + '<span>New Config</span>' + UIC.chev + '</div>'
    + '<div class="ecun-hico">' + UIC.gear + UIC.search + '</div></div>'
    + '<div class="ecun-grid">'
    + '<div class="ecun-pane">'
    + '<div class="ecun-ph">' + UIC.gear + '<span>SETTINGS</span></div>'
    + '<div class="ecun-col">'
    + '<div class="ecun-sec"><span>General ' + UIC.info + '</span><span class="ecun-secr"><i class="ecun-tog on"></i>' + UIC.chev + '</span></div>'
    + '<div class="ecun-kv"><span>Mode</span><span class="ecun-seg"><b class="on">Normal</b><b>Loop</b></span></div>'
    + '<div class="ecun-kv"><span>Delay Between</span><span class="ecun-sl"><i><b></b></i><em>4.0</em></span></div>'
    + '<div class="ecun-btn">Start From First</div>'
    + '</div>'
    + '<div class="ecun-col">'
    + '<div class="ecun-sec"><span>Config ' + UIC.info + '</span><span class="ecun-secr"><i class="ecun-tog on"></i>' + UIC.chev + '</span></div>'
    + '<div class="ecun-btn">Save Items</div>'
    + '<button type="button" class="ecun-btn load' + (wkPendingReload ? ' hot' : '') + '" data-wk-reload="1">Load Items</button>'
    + '</div></div>'
    + '<div class="ecun-pane">'
    + '<div class="ecun-ph">' + UIC.pts + '<span>POINTS</span></div>'
    + '<div class="ecun-col ecun-grow">'
    + '<div class="ecun-sec"><span>List ' + UIC.info + '</span><span class="ecun-secr"><em>' + (loaded ? pts + ' pts' : '0 pts') + '</em>' + UIC.chev + '</span></div>'
    + '<div class="ecun-list">' + uRows + '</div>'
    + '<div class="ecun-btn">Create New</div>'
    + '<div class="ecun-btn">Teleport</div>'
    + '<div class="ecun-btn">Previous / Next Point</div>'
    + '</div></div></div></div></div>';
  u.innerHTML = '<div class="ecwk-duo">' + expHtml + uniHtml + '</div>';
  fade(u, true);
  if (animate && !noMotion()) {
    u.classList.remove("pasting");
    void u.offsetWidth;
    u.classList.add("pasting");
    clearTimeout(u._pt);
    u._pt = setTimeout(() => u.classList.remove("pasting"), 520);
  }
}
function showUniPop(info, isReplace, animate = true) {
  if (isAntiTool()) {
    if (!info || info.empty) { aaStage = ""; aaMode = "single"; aaInfo = null; }
    else { aaMode = info.sets > 1 ? "bundle" : "single"; aaStage = "done"; aaInfo = { name: info.name || "Pack", sets: info.sets || 1, points: info.points || 24, items: info.items || [{ name: info.name || "Pack", points: info.points || 24 }] }; }
    renderAaPop(animate);
    return;
  }
  if (appDirTool() === "waku") { renderWakuPop(info, isReplace, animate); return; }
  renderUniSideBySide(info, isReplace, animate);
  return;
  const u = uniPop(), t = L();
  u.classList.remove("dlmode", "aamode", "wkmode", "unimode");
  const isWk = appDirTool() === "waku";
  const isEmpty = !info || info.empty;
  const dObj = curDirObj();
  const dirRaw = (dObj && dObj.dir) ? String(dObj.dir) : (isWk ? "C:\\WakuLauncher\\teleports" : "C:\\uni");
  const target = (dObj && dObj.target) ? String(dObj.target) : "waypoints.json";
  const defTab = isWk ? "teleports" : "uni";
  const parts = dirRaw.split(/[\\/]+/).filter(Boolean);
  const tabName = parts[parts.length - 1] || defTab;
  const rawSegs = parts.length ? parts : (isWk ? ["C:", "WakuLauncher", "teleports"] : ["C:", "uni"]);
  const shownSegs = rawSegs.length > 5 ? [rawSegs[0], "…", ...rawSegs.slice(-3)] : rawSegs;
  const crumbs = shownSegs.map((seg, i, arr) =>
    (i > 0 ? "<i>›</i>" : "") + (i === arr.length - 1 ? "<b>" + esc2(seg) + "</b>" : "<span>" + esc2(seg) + "</span>")
  ).join("");
  let rowsHtml = "", footHtml = "";
  if (isEmpty) {
    uniPopState = { empty: true };
    rowsHtml = '<div class="ecux-empty">' + esc2(t.exEmpty) + "</div>";
    footHtml = '<span>' + esc2(t.exItems.replace("{n}", 0)) + "</span>";
  } else {
    const nowStr = (info && info.time) || fmtExDate(new Date());
    const prevBakTime = (uniPopState && uniPopState.bakTime) || nowStr;
    const bakTime = isReplace ? nowStr : prevBakTime;
    const pts = info && info.points != null ? Number(info.points) : null;
    const nm = info && info.name ? info.name : target;
    let kbNum = pts != null && pts > 0 ? Math.max(1, Math.round(pts * 0.085)) : (8 + (nm.length * 3) % 24);
    if (isReplace && uniPopState && uniPopState.kbNum === kbNum) kbNum += 2;
    const kb = kbNum + " KB";
    uniPopState = { name: nm, points: pts, kbNum, time: nowStr, bakTime, isReplace: !!isReplace };
    rowsHtml =
      '<div class="ecux-row bak' + (isReplace && animate ? " flash" : "") + '"><div class="ecux-name">' + EX_FOLDER_SVG + '<span class="ecux-fn">_electrocat_backup</span></div><span class="ecux-dt">' + esc2(bakTime) + '</span><span class="ecux-tp">' + esc2(t.exFolder) + '</span><span class="ecux-sz"></span></div>'
      + '<div class="ecux-row file"><div class="ecux-name">' + EX_FILE_SVG + '<span class="ecux-fn">' + esc2(target) + '</span></div><span class="ecux-dt">' + esc2(nowStr) + '</span><span class="ecux-tp">' + esc2(t.exJson) + '</span><span class="ecux-sz">' + esc2(kb) + "</span></div>";
    footHtml = '<span>' + esc2(t.exItems.replace("{n}", 2)) + "</span><i>|</i><span>" + esc2(t.exSel) + "  " + esc2(kb) + "</span>";
  }
  u.innerHTML =
    '<div class="ecux-bar">'
    + '<div class="ecux-tab">' + EX_FOLDER_SVG + "<span>" + esc2(tabName) + '</span><span class="ecux-tx" aria-hidden="true">×</span></div>'
    + '<div class="ecux-win" aria-hidden="true"><svg viewBox="0 0 10 10"><path d="M1 5h8" stroke="currentColor" stroke-width="1.1"/></svg><svg viewBox="0 0 10 10"><rect x="1.5" y="1.5" width="7" height="7" rx=".8" fill="none" stroke="currentColor" stroke-width="1.1"/></svg><svg viewBox="0 0 10 10"><path d="M2 2l6 6M8 2L2 8" stroke="currentColor" stroke-width="1.1"/></svg></div>'
    + "</div>"
    + '<div class="ecux-nav">'
    + '<div class="ecux-arr" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M10.5 3.5 6 8l4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg><svg viewBox="0 0 16 16"><path d="M5.5 3.5 10 8l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg><svg viewBox="0 0 16 16"><path d="M3.5 10.5 8 6l4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg><svg viewBox="0 0 16 16"><path d="M13 8a5 5 0 1 1-1.3-3.4M13 3.2v2.4h-2.4" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg></div>'
    + '<div class="ecux-addr" title="' + esc2(dirRaw) + '">' + EX_FOLDER_SVG + '<div class="ecux-crumbs">' + crumbs + '</div><i class="ecux-prog" aria-hidden="true"></i></div>'
    + "</div>"
    + '<div class="ecux-body">'
    + '<div class="ecux-head"><span>' + esc2(t.exName) + "</span><span>" + esc2(t.exMod) + "</span><span>" + esc2(t.exType) + "</span><span>" + esc2(t.exSize) + "</span></div>"
    + rowsHtml
    + "</div>"
    + '<div class="ecux-foot">' + footHtml + "</div>";
  fade(u, true);
  if (!isEmpty && animate && !noMotion()) {
    u.classList.remove("pasting");
    void u.offsetWidth;
    u.classList.add("pasting");
    clearTimeout(u._pt);
    u._pt = setTimeout(() => u.classList.remove("pasting"), 740);
  }
}
function fade(node, on, ms = 320) {
  if (!node) return;
  clearTimeout(node._ft);
  if (node._raf) { cancelAnimationFrame(node._raf); node._raf = 0; }
  if (on) {
    if (node.hidden) { node.hidden = false; void node.offsetWidth; }
    node._raf = requestAnimationFrame(() => { node._raf = 0; node.classList.add("vis"); });
    return;
  }
  node.classList.remove("vis");
  node._ft = setTimeout(() => { if (!node.classList.contains("vis")) node.hidden = true; }, noMotion() ? 0 : ms);
}
function ringShow(on, mode, inSync) {
  const r = ring();
  if (r._raf) { cancelAnimationFrame(r._raf); r._raf = 0; }
  const wasSync = r.classList.contains("in-sync");
  const nextSync = on ? !!inSync : !!inSync;
  r.classList.toggle("waitclick", mode === "wait");
  r.classList.toggle("side", mode === "side");
  r.classList.toggle("explore", mode === "explore");
  r.classList.toggle("pill", mode === "pill");
  if (on && nextSync && !wasSync) {
    /* Vào kho tải: đặt lại opacity=0 sạch trước khi nâng z-index lên trên #syncView để fade-in êm không giật */
    r.style.transition = "none";
    r.classList.remove("vis");
    r.classList.add("in-sync");
    r.hidden = false;
    void r.offsetWidth;
    r.style.transition = "";
    r._raf = requestAnimationFrame(() => { r._raf = 0; r.classList.add("vis"); });
    return;
  }
  r.classList.toggle("in-sync", nextSync);
  if (on) { r.hidden = false; r._raf = requestAnimationFrame(() => { r._raf = 0; r.classList.add("vis"); }); }
  else { r.classList.remove("vis"); }
}
function cardShow(on, inSync) {
  const c = card();
  if (c._raf) { cancelAnimationFrame(c._raf); c._raf = 0; }
  if (!on) { clearTimeout(cardT); cardT = 0; c.classList.remove("vis"); return; }
  c.classList.toggle("in-sync", !!inSync);
  if (phase !== "useDone" && phase !== "dropDone" && !(phase === "unoffSim" && unoffSimStage === "zip")) c.classList.remove("dock-tr");
  c.hidden = false;
  c._raf = requestAnimationFrame(() => { c._raf = 0; c.classList.add("vis"); });
}
function showWait(text, atTop) {
  const w = waitPill();
  if (!text) { fade(w, false); w.classList.remove("top"); return; }
  w.classList.toggle("top", !!atTop);
  const h = '<span class="ecwt">' + esc2(text) + '</span><button type="button" class="ecwsk" data-tskip>' + esc2(L().skip) + '</button>';
  if (w._h !== h) { w._h = h; w.innerHTML = h; }
  fade(w, true);
}
function clearWRing() {
  document.querySelectorAll(".ec-wring,.ec-tickpop").forEach(n => n.classList.remove("ec-wring", "ec-tickpop"));
}
function setWRing(node) {
  clearWRing();
  if (node) node.classList.add("ec-wring");
}
function labelOf(node) {
  if (!node || !node.getAttribute) return "";
  const g = k => (node.getAttribute(k) || "").trim();
  for (const v of [g("title"), g("aria-label"), g("placeholder")]) if (v && v.length < 48) return v;
  const s = (node.textContent || "").trim().replace(/\s+/g, " ");
  return s.length > 1 && s.length < 48 ? s : "";
}

/* ---------- hình học vòng sáng & thẻ ---------- */
function zf() {
  const R = document.documentElement, cw = R.clientWidth;
  if (!cw) return 1;
  const f = R.getBoundingClientRect().width / cw;
  return f > 0.2 && f < 5 ? f : 1;
}
function aim() {
  if (!live() || !el || !vis(el)) return null;
  const f = zf(), b = el.getBoundingClientRect(), W = innerWidth / f, H = innerHeight / f, m = 12;
  const tt = $("toast"), ttVis = !!(tt && !tt.hidden && vis(tt));
  const mb = ttVis ? Math.max(m, H - tt.getBoundingClientRect().top / f + 12) : m;
  const isSide = el.tagName === "ASIDE";
  const isSyGrid = el.classList && el.classList.contains("sygrid");
  const isBtLinks = el.classList && el.classList.contains("btlinks");
  const g = isSide ? -6 : isBtLinks ? 5 : 4;
  let x = b.left / f, y = b.top / f, w = b.width / f, h = b.height / f;
  /* Khi khoanh cụm nút hỗ trợ (.btlinks): ôm sát theo đúng hai nút Discord & Website thay vì chiều rộng tiêu đề phía trên */
  if (isBtLinks) {
    const kids = [...el.children].filter(vis);
    if (kids.length) {
      let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
      for (const k of kids) {
        const kr = k.getBoundingClientRect();
        x1 = Math.min(x1, kr.left / f); y1 = Math.min(y1, kr.top / f);
        x2 = Math.max(x2, kr.right / f); y2 = Math.max(y2, kr.bottom / f);
      }
      if (x2 > x1 && y2 > y1) { x = x1; y = y1; w = x2 - x1; h = y2 - y1; }
    }
  }
  /* Khi bảng Danh mục (.ppop) đang mở trong Bước 6: gom luôn cả nút chọn + bảng xổ xuống vào 1 khung khoanh gọn */
  const openPop = (el.classList && (el.classList.contains("picker") || el.id === "tabs")) ? el.querySelector(".ppop") : null;
  if (openPop && vis(openPop)) {
    const pr = openPop.getBoundingClientRect();
    const x1 = Math.min(x, pr.left / f), y1 = Math.min(y, pr.top / f);
    const x2 = Math.max(x + w, pr.right / f), y2 = Math.max(y + h, pr.bottom / f);
    x = x1; y = y1; w = x2 - x1; h = y2 - y1;
  }
  if (isSyGrid) {
    const syin = document.querySelector("#syncView .syin");
    if (syin) {
      const ir = syin.getBoundingClientRect();
      const syTools = document.querySelector("#syncView .sytools");
      const syDock = document.querySelector("#syncView .sydock");
      const topLim = (syTools && vis(syTools) ? Math.max(ir.top, syTools.getBoundingClientRect().bottom) : ir.top) / f + 6;
      const botLim = Math.min(H - mb - 8, (syDock && vis(syDock) ? Math.min(ir.bottom, syDock.getBoundingClientRect().top) : ir.bottom) / f - 10);
      const y1 = Math.max(y, topLim), y2 = Math.min(y + h, botLim);
      if (y2 - y1 > 80) { y = y1; h = y2 - y1; }
    }
  }
  const c = card(), cw = c.offsetWidth || 330, ch = c.offsetHeight || 190, sp = 18;
  const clampX = v => Math.max(m, Math.min(Math.max(m, W - cw - m), v));
  const anchorX = w > cw ? clampX(x + (w - cw) / 2) : clampX(x);
  const vt = Math.max(m, y), vb = Math.min(H - mb, y + h);
  const cySide = () => Math.max(m, Math.min(Math.max(m, H - ch - mb), (vt + vb) / 2 - ch / 2));
  let p;
  if (openPop && vis(openPop)) {
    /* Khi bảng Danh mục đang mở rộng: đặt thẻ gọn bên phải bảng (hoặc sát mép phải phía trên) để không che mất danh sách vùng */
    if (x + w + g + sp + cw <= W - m) p = [x + w + g + sp, Math.max(m, y)];
    else p = [Math.max(m, W - cw - m), Math.max(66, y - 54)];
  }
  else if (phase === "unoffSim" && (unoffSimStage === "rename" || unoffSimStage === "move")) {
    /* Đặt thẻ hướng dẫn thẳng mép trái dưới dòng đang minh họa -> chừa trọn khoảng bên phải cho hộp Đổi tên / Di chuyển */
    const py = (y + h + g + sp + ch <= H - mb) ? (y + h + g + sp) : Math.max(m, y - g - sp - ch);
    p = [clampX(x), py];
  }
  else if (isSyGrid) {
    if (y + h + g + sp + ch <= H - mb) p = [anchorX, y + h + g + sp];
    else if (y - g - sp - ch >= m) p = [anchorX, y - g - sp - ch];
    else p = [anchorX, Math.max(m, H - ch - mb - 16)];
  }
  else if (isSide && x + w + sp + cw <= W - m) p = [x + w + sp, Math.max(m, Math.min(H - ch - mb, y + Math.min(120, h * 0.2)))];
  else if (phase === "collabSnezh" && x + w + g + sp + cw <= W - m) p = [x + w + g + sp, cySide()];
  else if (y + h + g + sp + ch <= H - mb) p = [anchorX, y + h + g + sp];
  else if (y - g - sp - ch >= m) p = [anchorX, y - g - sp - ch];
  else if (x + w + g + sp + cw <= W - m) p = [x + w + g + sp, cySide()];
  else if (x - g - sp - cw >= m) p = [x - g - sp - cw, cySide()];
  else p = [anchorX, cySide()];
  /* Tránh đè lên cửa sổ File Explorer mô phỏng (#ecUniPop ở góc dưới trái) */
  const up = $("ecUniPop");
  if (up && !up.hidden && up.offsetHeight > 2) {
    const ur = up.getBoundingClientRect();
    const ul = ur.left / f, ut = ur.top / f, urt = ur.right / f, ub = ur.bottom / f;
    if (p[0] < urt + 12 && p[0] + cw > ul - 12 && p[1] < ub + 12 && p[1] + ch > ut - 12) {
      if (urt + 14 + cw <= W - m) p[0] = urt + 14;
      else if (ut - 14 - ch >= m) p[1] = ut - 14 - ch;
    }
  }
  return { x: x - g, y: y - g, rw: Math.max(24, w + g * 2), rh: Math.max(24, h + g * 2), cx: p[0], cy: p[1] };
}
let raf = 0, geo = null, cgeo = null, A = null, B = null, t0 = 0, dur = 0, cardHold = 0, onLand = null;
function paint(force) {
  const r = ring(), c = card();
  if (r && geo) {
    const x = geo.x.toFixed(2), y = geo.y.toFixed(2), w = Math.round(geo.rw), h = Math.round(geo.rh);
    if (force || x !== r._x || y !== r._y) { r._x = x; r._y = y; r.style.transform = "translate3d(" + x + "px," + y + "px,0)"; }
    if (force || w !== r._w || h !== r._h) { r._w = w; r._h = h; r.style.width = w + "px"; r.style.height = h + "px"; }
  }
  if (c && cgeo && !cardHold && !c.classList.contains("dock-tr")) {
    const x = cgeo.x.toFixed(2), y = cgeo.y.toFixed(2);
    if (force || x !== c._x || y !== c._y) { c._x = x; c._y = y; c.style.transform = "translate3d(" + x + "px," + y + "px,0)"; }
  }
}
function stepFn(now) {
  raf = 0;
  if (!live() || !A || !B) { A = null; B = null; const r = $("ecRing"); if (r) r.classList.remove("flying"); return; }
  let k = (now - t0) / dur; if (k > 1) k = 1;
  const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
  geo = { x: A.g.x + (B.g.x - A.g.x) * e, y: A.g.y + (B.g.y - A.g.y) * e, rw: A.g.rw + (B.g.rw - A.g.rw) * e, rh: A.g.rh + (B.g.rh - A.g.rh) * e };
  cgeo = { x: A.c.x + (B.c.x - A.c.x) * e, y: A.c.y + (B.c.y - A.c.y) * e };
  paint();
  if (k < 1) { raf = requestAnimationFrame(stepFn); return; }
  A = null; B = null;
  const r = $("ecRing"); if (r) r.classList.remove("flying");
  const f = onLand; onLand = null; f && f();
}
function rafOff() { if (raf) { cancelAnimationFrame(raf); raf = 0; } const r = $("ecRing"); if (r) r.classList.remove("flying"); clearTimeout(cardT); cardT = 0; }
function fly(ms, done, isTrack) {
  if (!live()) return;
  const t = aim(); if (!t) { done && done(); return; }
  const g = { x: t.x, y: t.y, rw: t.rw, rh: t.rh }, c = { x: t.cx, y: t.cy };
  if (!geo || !cgeo || noMotion()) { geo = g; cgeo = c; A = null; B = null; rafOff(); paint(1); done && done(); return; }
  const d = Math.abs(g.x - geo.x) + Math.abs(g.y - geo.y) + Math.abs(g.rw - geo.rw) + Math.abs(g.rh - geo.rh) + Math.abs(c.x - cgeo.x) + Math.abs(c.y - cgeo.y);
  if (d < 0.7) { if (!raf) { geo = g; cgeo = c; paint(); } done && done(); return; }
  if (raf && A && B) {
    if (isTrack) { B = { g, c }; return; }
    /* Chuyển bước mới khi vòng đang bay/bám: luôn khởi động đường bay mới từ vị trí hiện tại để không kế thừa t0 sắp hết hạn */
    A = { g: { ...geo }, c: { ...cgeo } }; B = { g, c };
    t0 = performance.now();
    dur = ms || Math.min(460, Math.max(240, d * 0.3));
    if (done !== undefined) onLand = done || null;
    return;
  }
  onLand = done || null;
  A = { g: { ...geo }, c: { ...cgeo } }; B = { g, c };
  t0 = performance.now();
  dur = ms || Math.min(460, Math.max(240, d * 0.3));
  const r = $("ecRing"); if (r) r.classList.add("flying");
  raf = requestAnimationFrame(stepFn);
}

/* ---------- vẽ thẻ hướng dẫn ---------- */
function renderCard(cfg) {
  const t = L(), c = card();
  const dots = cfg.dots
    ? '<div class="tcdots">' + Array.from({ length: cfg.dots.total }, (_, k) => '<i class="' + (k === cfg.dots.idx ? "on" : k < cfg.dots.idx ? "ok" : "") + '"></i>').join("") + '</div>'
    : "";
  c.innerHTML = '<div class="tctop"><span>' + esc2(cfg.step) + '</span><button type="button" class="tcsk" data-tskip>' + esc2(t.skip) + '</button></div>'
    + '<h3>' + esc2(cfg.h) + '</h3>'
    + (cfg.chip ? '<div class="tcchip"><span>→</span>' + esc2(cfg.chip) + '</div>' : '')
    + '<p>' + T(cfg.d) + '</p>'
    + dots
    + '<div class="tcact">'
    + (cfg.leftAttr ? '<button type="button" class="btn" ' + cfg.leftAttr + '>' + esc2(cfg.leftLabel) + '</button>' : cfg.prev ? '<button type="button" class="btn" data-tprev>' + esc2(t.prev) + '</button>' : '<span></span>')
    + (cfg.actAttr ? '<button type="button" class="btn pri" ' + cfg.actAttr + '>' + esc2(cfg.actLabel) + '</button>' : '') + '</div>';
  if (!noMotion()) { c.classList.remove("anim"); void c.offsetWidth; c.classList.add("anim"); }
}

function dockCard(cfg) {
  const c = card(), wasAnchoredVis = c.classList.contains("vis") && !c.classList.contains("dock-tr");
  const snapP = phase, snapS = unoffSimStage;
  const place = () => {
    if (!live() || phase !== snapP || unoffSimStage !== snapS) return;
    c.classList.add("dock-tr");
    c.classList.toggle("above-wk", !!cfg.aboveWk);
    c.style.transform = ""; c._x = ""; c._y = "";
    renderCard(cfg);
    cardShow(true, false);
  };
  if (wasAnchoredVis && !noMotion()) {
    cardShow(false);
    cardT = setTimeout(() => { cardT = 0; place(); }, 260);
  } else {
    place();
  }
}

function landCard(cfg, instant, ringMode, delayMs, flyMs) {
  if (!el || !vis(el)) return;
  clearTimeout(cardT); cardT = 0;
  const c = card(), wasVis = c.classList.contains("vis"), wasDock = wasVis && c.classList.contains("dock-tr");
  const inSync = phase === "syncDetail";
  if (el.tagName !== "ASIDE" && !(el.classList && el.classList.contains("sygrid"))) {
    try { el.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "auto" }); } catch { }
  }
  if (instant) geo = null;
  ringShow(true, ringMode || false, inSync);
  let pause = (!noMotion() && delayMs > 0) ? delayMs : 0;
  if (!noMotion() && (wasDock || (instant && wasVis && delayMs > 0))) pause = Math.max(pause, 260);
  const fadeOutDoneAt = (wasVis && !noMotion()) ? performance.now() + 250 : 0;
  cardHold = (instant && !pause && !fadeOutDoneAt) ? 0 : 1;
  if (!instant || pause || fadeOutDoneAt) cardShow(false);
  const reveal = () => {
    cardHold = 0;
    if (!live() || mainPaused || (phase !== "syncDetail" && (isAnyModal() || isSyncPresent()))) return;
    if (phase === "syncDetail" && !isSyncOpen()) return;
    c.classList.remove("dock-tr", "above-wk");
    renderCard(cfg);
    const t = aim();
    if (t) { cgeo = { x: t.cx, y: t.cy }; paint(1); }
    cardShow(true, phase === "syncDetail");
  };
  fly(flyMs || 0, () => {
    const rem = Math.max(pause, fadeOutDoneAt ? Math.ceil(fadeOutDoneAt - performance.now()) : 0);
    if (rem > 12) { cardHold = 1; cardT = setTimeout(() => { cardT = 0; reveal(); }, rem); }
    else reveal();
  });
}

/* ---------- Bước 1c: đồng bộ vòng trắng & gợi ý ngay trong hộp Chọn thư mục uni ---------- */
function syncGearModal() {
  if (phase !== "gearModal" || !isSetupOpen() || !gearWaitReady) return;
  const t = L(), mb = $("mbody"); if (!mb) return;
  const scanning = typeof SETUP !== "undefined" && !!SETUP.scanning;
  if (scanning) { clearWRing(); showWait(t.g1scan); return; }
  const saveBtn = mb.querySelector("[data-msave]");
  const browseBtn = mb.querySelector("[data-browse]");
  const listEl = mb.querySelector(".unilist");
  const cands = (typeof SETUP !== "undefined" && Array.isArray(SETUP.cands)) ? SETUP.cands : [];
  const chosen = typeof SETUP !== "undefined" ? SETUP.chosen : null;
  const isAuto = typeof SETUP !== "undefined" && !!SETUP.auto;
  const activeDir = (typeof DIRS !== "undefined" && DIRS[(typeof SETUP !== "undefined" && SETUP.tool) || appDirTool()]) || (typeof UNI !== "undefined" ? UNI : null);
  const alreadySet = !!(activeDir && activeDir.exists && chosen && chosen.dir === activeDir.dir);

  if (saveBtn && !saveBtn.disabled && chosen) {
    setWRing(saveBtn);
    showWait(isAuto ? t.g1auto : gearManual ? t.g1picked : alreadySet ? t.g1ready : t.g1auto);
  } else if (cands.length > 1 && listEl) {
    setWRing(listEl);
    showWait(t.g1multi);
  } else if (browseBtn) {
    setWRing(browseBtn);
    showWait(t.g1none);
  }
}
function watchModal(on) {
  if (mbodyObs) { mbodyObs.disconnect(); mbodyObs = null; }
  if (!on) return;
  const mb = $("mbody"); if (!mb) return;
  mbodyObs = new MutationObserver(() => syncGearModal());
  mbodyObs.observe(mb, { childList: true, subtree: true });
}

/* ---------- Bước 2c: danh sách các mục chi tiết bên trong kho tải #syncView ---------- */
function clearSyncDemoTick(keepReal) {
  clearTimeout(syncDemoT); syncDemoT = 0;
  clearTimeout(syncDemoT2); syncDemoT2 = 0;
  const dt = syncDemoTick; syncDemoTick = null;
  if (!dt) return;
  if (dt.fake) {
    try {
      if (dt.fakeChk && dt.fakeChk.parentNode) {
        if (dt.doneEl) dt.fakeChk.replaceWith(dt.doneEl);
        else dt.fakeChk.remove();
      }
      if (dt.card) { dt.card.classList.remove("on", "pulse"); dt.card.classList.add("done"); }
    } catch { }
    return;
  }
  if (keepReal) return;
  try {
    if (dt.isCollab && dt.rowIdx !== undefined) {
      const row = document.querySelector('#syncView .sycolgrid .syrow[data-synctog="' + dt.rowIdx + '"]');
      if (row && row.classList.contains("on")) row.click();
    } else if (dt.reg) {
      const chk = document.querySelector('#syncView .syrcard[data-reg="' + dt.reg + '"] .syrc-chk');
      if (chk && chk.getAttribute("aria-checked") === "true") chk.click();
    }
  } catch { }
}
function popTickBox(bx) {
  if (!bx) return;
  setWRing(bx);
  if (!noMotion()) {
    bx.classList.remove("ec-tickpop");
    void bx.offsetWidth;
    bx.classList.add("ec-tickpop");
  }
}
function startSyncDemoTick(cardNode, isCollab, expectIdx) {
  clearTimeout(syncDemoT); syncDemoT = 0;
  clearTimeout(syncDemoT2); syncDemoT2 = 0;
  if (!cardNode || !vis(cardNode)) return;
  const popDelay = noMotion() ? 0 : 420;
  const tickDelay = noMotion() ? 220 : 1700;
  if (isCollab) {
    /* Bỏ chọn trước để ô bắt đầu ở trạng thái trống -> nảy sáng lên 1 nhịp -> chờ 1 lúc rồi mới tự tích */
    if (!cardNode.classList.contains("fin") && cardNode.classList.contains("on")) cardNode.click();
    const rowIdx = cardNode.dataset.synctog;
    syncDemoT = setTimeout(() => {
      syncDemoT = 0;
      if (phase !== "syncDetail" || subIdx !== expectIdx || !isSyncOpen() || isSyncBusy()) return;
      const curRow = document.querySelector('#syncView .sycolgrid .syrow[data-synctog="' + rowIdx + '"]') || cardNode;
      popTickBox(curRow.querySelector(".sybx"));
      if (curRow.classList.contains("fin")) return;
      syncDemoT2 = setTimeout(() => {
        syncDemoT2 = 0;
        if (phase !== "syncDetail" || subIdx !== expectIdx || !isSyncOpen() || isSyncBusy()) return;
        const r2 = document.querySelector('#syncView .sycolgrid .syrow[data-synctog="' + rowIdx + '"]') || curRow;
        if (!r2.classList.contains("on")) {
          r2.click();
          syncDemoTick = { real: true, isCollab: true, rowIdx };
          const bx2 = r2.querySelector(".sybx");
          if (bx2) { bx2.classList.remove("ec-tickpop"); setWRing(bx2); }
        }
      }, tickDelay);
    }, popDelay);
    return;
  }
  const chk = cardNode.querySelector(".syrc-chk:not(:disabled)");
  if (chk) {
    const noneBtn = document.querySelector("#syncView [data-syncnone]");
    if (noneBtn && !noneBtn.disabled) noneBtn.click();
    const reg = cardNode.dataset.reg;
    const cur0 = document.querySelector('#syncView .syrcard[data-reg="' + reg + '"] .syrc-chk:not(:disabled)') || chk;
    if (cur0.getAttribute("aria-checked") === "true") cur0.click();
    syncDemoT = setTimeout(() => {
      syncDemoT = 0;
      if (phase !== "syncDetail" || subIdx !== expectIdx || !isSyncOpen() || isSyncBusy()) return;
      const cur1 = document.querySelector('#syncView .syrcard[data-reg="' + reg + '"] .syrc-chk:not(:disabled)');
      if (!cur1) return;
      popTickBox(cur1.querySelector(".sybx") || cur1);
      syncDemoT2 = setTimeout(() => {
        syncDemoT2 = 0;
        if (phase !== "syncDetail" || subIdx !== expectIdx || !isSyncOpen() || isSyncBusy()) return;
        const curChk = document.querySelector('#syncView .syrcard[data-reg="' + reg + '"] .syrc-chk:not(:disabled)');
        if (curChk && curChk.getAttribute("aria-checked") !== "true") {
          curChk.click();
          syncDemoTick = { real: true, isCollab: false, reg };
          const bx2 = curChk.querySelector(".sybx") || curChk;
          bx2.classList.remove("ec-tickpop");
          setWRing(bx2);
        }
      }, tickDelay);
    }, popDelay);
    return;
  }
  /* Trường hợp máy đã tải đủ 100% (không còn .syrc-chk thật): thay tạm .syrc-done bằng ô tick minh họa để giữ đúng 2 cột grid */
  const doneEl = cardNode.querySelector(".syrc-done");
  if (!doneEl) return;
  clearSyncDemoTick(true);
  const fakeChk = document.createElement("span");
  fakeChk.className = "syrc-chk ec-demochk";
  fakeChk.setAttribute("aria-hidden", "true");
  fakeChk.innerHTML = '<span class="sybx"></span>';
  doneEl.replaceWith(fakeChk);
  const fakeBx = fakeChk.querySelector(".sybx");
  syncDemoTick = { fake: true, card: cardNode, fakeChk, doneEl };
  syncDemoT = setTimeout(() => {
    syncDemoT = 0;
    if (phase !== "syncDetail" || subIdx !== expectIdx || !isSyncOpen()) return;
    popTickBox(fakeBx);
    syncDemoT2 = setTimeout(() => {
      syncDemoT2 = 0;
      if (phase !== "syncDetail" || subIdx !== expectIdx || !isSyncOpen()) return;
      fakeBx.classList.remove("ec-tickpop");
      cardNode.classList.remove("done");
      cardNode.classList.add("on");
      if (!noMotion()) { cardNode.classList.remove("pulse"); void cardNode.offsetWidth; cardNode.classList.add("pulse"); }
    }, tickDelay);
  }, popDelay);
}
function syncSubSteps() {
  const t = L(), v = $("syncView"); if (!v) return [];
  const isCollab = v.dataset.collab === "1" || (typeof SYNC !== "undefined" && !!SYNC.collab);
  const langBar = !isCollab ? v.querySelector(".sytools .sylg") : null;
  const hero = v.querySelector(".syhero");
  const grid = v.querySelector(".sygrid");
  const pickCard = isCollab
    ? (v.querySelector(".sycolgrid .syrow:not(.fin)") || v.querySelector(".sycolgrid .syrow"))
    : ((v.querySelector(".syrcard .syrc-chk:not(:disabled)") && v.querySelector(".syrcard .syrc-chk:not(:disabled)").closest(".syrcard")) || v.querySelector(".syrcard"));
  const chkBtn = v.querySelector(".sytools .sychk") || v.querySelector(".sychk");
  const out = [];
  if (langBar && vis(langBar)) {
    out.push({ kind: "lang", scroll: "top", node: langBar, h: t.s2langH, d: t.s2langD });
  }
  if (hero && vis(hero)) {
    const allDone = hero.classList.contains("done");
    out.push({ kind: "hero", scroll: "top", node: hero, h: t.s2aH, d: allDone ? t.s2aDone : (isCollab ? t.s2aDG : t.s2aD) });
  }
  if (grid && vis(grid)) {
    out.push({ kind: "grid", scroll: "grid", node: grid, h: t.s2gridH, d: t.s2gridD });
  }
  if (pickCard && vis(pickCard)) {
    out.push({ kind: "pick", scroll: "pick", isCollab, node: pickCard, h: t.s2bH, d: isCollab ? t.s2bDG : t.s2bD });
  }
  if (chkBtn && vis(chkBtn)) {
    out.push({ kind: "chk", scroll: "top", node: chkBtn, h: t.s2chkH, d: t.s2chkD });
  }
  if (!out.length) {
    const fb = v.querySelector(".sychk") || v.querySelector(".synote") || v.querySelector(".sytop");
    if (fb && vis(fb)) out.push({ kind: "err", scroll: "top", node: fb, h: t.s2errH, d: t.s2errD });
  }
  return out;
}
function watchOverlays(on) {
  if (overlayObs) { overlayObs.disconnect(); overlayObs = null; }
  if (!on) return;
  overlayObs = new MutationObserver(() => { if (live()) tick(); });
  for (const id of ["modal", "syncView", "dlg", "news", "upd", "ecWelcome"]) {
    const n = $(id);
    if (n) overlayObs.observe(n, { attributes: true, attributeFilter: ["hidden", "class"] });
  }
}
function enterSyncDetailReady() {
  if (phase !== "syncLoad" || !isSyncOpen() || isSyncLoading() || syncReadyScheduled) return;
  syncReadyScheduled = true;
  showWait("");
  /* Đợi màn tải hiện rõ xong xuôi (~950ms sau khi nạp xong, tối thiểu 1.3s từ lúc mở) rồi mới tối dần & khoanh vào thẻ đầu */
  const wait = noMotion() ? 0 : Math.max(950, 1300 - (performance.now() - syncOpenAt));
  const reveal = () => {
    if (phase !== "syncLoad" || !isSyncOpen() || isSyncLoading()) return;
    const list = syncSubSteps(), first = list[0] ? list[0].node : null;
    if (first && vis(first) && !noMotion()) {
      el = first;
      const t = aim(), pad = 24;
      if (t) {
        geo = { x: t.x - pad, y: t.y - pad, rw: t.rw + pad * 2, rh: t.rh + pad * 2 };
        cgeo = { x: t.cx, y: t.cy };
        const r = ring();
        if (r._raf) { cancelAnimationFrame(r._raf); r._raf = 0; }
        r.style.transition = "none";
        r.classList.remove("vis", "side", "explore", "waitclick", "pill");
        r.classList.add("in-sync");
        r.hidden = false;
        paint(1);
        void r.offsetWidth;
        r.style.transition = "";
      }
      enterSyncDetail(0, false, 200, 440);
      return;
    }
    enterSyncDetail(0, true, 160);
  };
  if (wait > 12) {
    clearTimeout(stepT);
    stepT = setTimeout(reveal, wait);
    return;
  }
  reveal();
}
function watchSync(on) {
  if (syncObs) { syncObs.disconnect(); syncObs = null; }
  if (!on) return;
  const v = $("syncView"); if (!v) return;
  syncObs = new MutationObserver(() => {
    if (phase === "syncLoad" && isSyncOpen() && !isSyncLoading()) enterSyncDetailReady();
  });
  syncObs.observe(v, { childList: true, subtree: true });
}

/* ---------- chuyển trạng thái ---------- */
function enterGearIntro(instant, delayMs) {
  clearTimeout(stepT); watchModal(false); watchSync(false); clearWRing(); showWait("");
  const isAA = isAntiTool();
  const g = isAA ? ($("toolBtn") || $("gear")) : $("gear");
  if (!g || !vis(g)) { enterSyncIntro(true, delayMs); return; }
  phase = "gearIntro"; el = g; gearManual = false;
  const t = L();
  landCard({
    step: t.of.replace("{a}", 1).replace("{b}", TOTAL_STEPS),
    h: t.g1h, d: t.g1d, chip: labelOf(g),
    dots: { idx: 0, total: TOTAL_STEPS },
    prev: false, actAttr: isAA ? "data-tnext" : "data-tgot", actLabel: isAA ? t.next : t.got,
  }, instant, false, delayMs);
}
function enterGearWait() {
  const g = $("gear");
  if (!g || !vis(g)) { enterSyncIntro(true); return; }
  phase = "gearWait"; el = g;
  cardShow(false);
  ringShow(true, "wait");
  fly(160);
  showWait(L().g1w);
}
function enterGearModal() {
  clearTimeout(stepT); rafOff(); onLand = null; cardHold = 0;
  phase = "gearModal"; el = null; gearManual = false; gearWaitReady = false;
  ringShow(false, false); cardShow(false);
  watchModal(true);
  /* Chờ modal mở ổn định ~280ms rồi mới bật vòng trắng và thanh nhắc */
  if (noMotion()) { gearWaitReady = true; syncGearModal(); return; }
  stepT = setTimeout(() => { if (phase === "gearModal") { gearWaitReady = true; syncGearModal(); } }, 280);
}
function enterSyncIntro(instant, delayMs) {
  clearTimeout(stepT); watchModal(false); watchSync(false); clearWRing(); showWait("");
  const s = $("syncBtn");
  if (!s || !vis(s)) { enterSideIntro(true, delayMs); return; }
  phase = "syncIntro"; el = s;
  const t = L();
  landCard({
    step: t.of.replace("{a}", 2).replace("{b}", TOTAL_STEPS),
    h: t.s1h, d: t.s1d, chip: labelOf(s),
    dots: { idx: 1, total: TOTAL_STEPS },
    prev: vis($("gear")), actAttr: "data-tgot", actLabel: t.got,
  }, instant, false, delayMs);
}
function enterSyncWait() {
  const s = $("syncBtn");
  if (!s || !vis(s)) { enterSideIntro(true); return; }
  phase = "syncWait"; el = s;
  cardShow(false);
  ringShow(true, "wait");
  fly(160);
  showWait(L().s1w);
}
function enterSyncLoad() {
  clearTimeout(stepT); rafOff(); onLand = null; cardHold = 0; watchModal(false); clearWRing(); showWait(""); clearSyncDemoTick();
  const w = $("ecWait"); if (w) { clearTimeout(w._ft); w.classList.remove("vis", "top"); w.hidden = true; }
  phase = "syncLoad"; el = null; subIdx = 0; dlSeenBusy = false; syncReadyScheduled = false; syncOpenAt = performance.now();
  ringShow(false, false); cardShow(false);
  watchSync(true);
  if (isSyncOpen() && !isSyncLoading()) { enterSyncDetailReady(); return; }
}
function enterSyncDetail(idx, instant, delayMs, flyMs) {
  clearTimeout(stepT); clearTimeout(syncDemoT); syncDemoT = 0; clearTimeout(syncDemoT2); syncDemoT2 = 0; clearWRing(); showWait("");
  if (!isSyncOpen()) { clearSyncDemoTick(); enterSideIntro(true, 240); return; }
  const list = syncSubSteps();
  if (!list.length) { enterSyncFree(); return; }
  if (idx < 0) idx = 0;
  if (idx >= list.length) { enterSyncFree(); return; }
  const item = list[idx];
  /* Bỏ dấu tick thử khi rời khỏi bước tích hoặc khi quay lại bước tích (để chạy lại sạch cả khi máy đã tải đủ 100%) */
  if (item.kind !== "chk") clearSyncDemoTick();
  phase = "syncDetail"; subIdx = idx; el = item.node;
  const t = L(), last = idx === list.length - 1;
  const stepLbl = t.of.replace("{a}", 2).replace("{b}", TOTAL_STEPS) + (list.length > 1 ? " · " + (idx + 1) + "/" + list.length : "");
  const cfg = {
    step: stepLbl,
    h: item.h, d: item.d, chip: "",
    dots: { idx, total: list.length },
    prev: idx > 0,
    actAttr: "data-tnext",
    actLabel: last ? t.got : t.next,
  };
  const syin = document.querySelector("#syncView .syin");
  let scrolled = false, wantTop = null;
  if (syin) {
    if (item.scroll === "top") wantTop = 0;
    else if (item.scroll === "grid" || item.scroll === "pick") {
      const ir = syin.getBoundingClientRect(), nr = item.node.getBoundingClientRect();
      const syTools = document.querySelector("#syncView .sytools");
      const stickyH = syTools && vis(syTools) ? syTools.offsetHeight + 8 : 0;
      const pad = item.scroll === "grid" ? 10 : 18;
      wantTop = Math.max(0, Math.round(syin.scrollTop + nr.top - ir.top - stickyH - pad));
    }
    if (wantTop !== null && Math.abs(syin.scrollTop - wantTop) > 14) {
      scrolled = !instant && !noMotion();
      try { syin.scrollTo({ top: wantTop, behavior: scrolled ? "smooth" : "auto" }); }
      catch { syin.scrollTop = wantTop; scrolled = false; }
    }
  }
  const go = (freshBloom) => {
    if ((phase !== "syncDetail" && phase !== "syncScroll") || subIdx !== idx || !isSyncOpen()) return;
    phase = "syncDetail"; el = item.node;
    if (freshBloom && !noMotion() && vis(el)) {
      const tt = aim(), pad = 20;
      if (tt) {
        geo = { x: tt.x - pad, y: tt.y - pad, rw: tt.rw + pad * 2, rh: tt.rh + pad * 2 };
        cgeo = { x: tt.cx, y: tt.cy };
        const r = ring();
        if (r._raf) { cancelAnimationFrame(r._raf); r._raf = 0; }
        r.style.transition = "none";
        r.classList.remove("vis", "side", "explore", "waitclick", "pill");
        r.classList.add("in-sync");
        r.hidden = false;
        paint(1);
        void r.offsetWidth;
        r.style.transition = "";
        landCard(cfg, false, false, 60, 300);
        if (item.kind === "pick") startSyncDemoTick(item.node, item.isCollab, idx);
        return;
      }
    }
    landCard(cfg, instant, false, delayMs, flyMs);
    if (item.kind === "pick") startSyncDemoTick(item.node, item.isCollab, idx);
  };
  if (scrolled) {
    /* Tắt vòng khoanh + thẻ cũ, đợi lướt xong hoàn toàn rồi mới khoanh vào vùng mới */
    phase = "syncScroll"; el = null; rafOff(); onLand = null; cardHold = 0;
    ringShow(false, false, true); cardShow(false);
    const startAt = performance.now();
    let prevTop = syin.scrollTop, stillN = 0;
    const waitScroll = () => {
      if (phase !== "syncScroll" || subIdx !== idx || !isSyncOpen()) return;
      const curTop = syin.scrollTop, elapsed = performance.now() - startAt;
      const reached = Math.abs(curTop - wantTop) <= 2;
      if (Math.abs(curTop - prevTop) < 0.5) stillN++; else stillN = 0;
      prevTop = curTop;
      if (reached || (elapsed > 260 && stillN >= 3) || elapsed > 650) {
        stepT = setTimeout(() => go(true), 60);
        return;
      }
      stepT = setTimeout(waitScroll, 40);
    };
    stepT = setTimeout(waitScroll, 100);
    return;
  }
  go(false);
}
function s2freeText() {
  const code = (typeof SYNC !== "undefined" && SYNC && SYNC.lang && typeof LANGS !== "undefined" && LANGS[SYNC.lang]) ? SYNC.lang : LANG();
  const nm = (typeof LANGS !== "undefined" && LANGS[code]) || "Tiếng Việt";
  return L().s2free.replace("{lang}", nm);
}
function enterSyncFree() {
  clearTimeout(stepT); rafOff(); onLand = null; cardHold = 0; watchSync(false); clearWRing(); clearSyncDemoTick();
  phase = "syncFree"; el = null; dlSeenBusy = false;
  /* Gỡ màn tối trong #syncView để người dùng tự do chọn & tải file; khi nào đóng kho (× hoặc Esc) thì tự sang bước 3 */
  ringShow(false, false, true); cardShow(false);
  showWait(s2freeText(), true);
}
function enterSyncDownloading() {
  clearTimeout(stepT); rafOff(); onLand = null; cardHold = 0; watchSync(false); clearWRing(); clearSyncDemoTick(true);
  phase = "syncDownloading"; el = null; dlSeenBusy = false;
  /* Giữ .in-sync khi tắt để lớp phủ trong #syncView mờ dần 200ms thay vì biến mất đột ngột */
  ringShow(false, false, true); cardShow(false);
  showWait(L().s2dlWait, true);
}
function enterSyncDoneClose() {
  rafOff(); onLand = null; cardHold = 0;
  phase = "syncDoneClose"; el = null;
  ringShow(false, false, true); cardShow(false);
  const closeBtn = document.querySelector("#syncView .syx");
  setWRing(closeBtn);
  showWait(L().s2dlDone, true);
}
/* Khi modal trong suốt đang fade-out (.closing): đặt vòng bước kế ở opacity=0 rồi fade-in bù trừ cùng nhịp modal
   -> tổng độ tối giữ phẳng ~68%, không bị chớp đen 90% rồi bật sáng lại */
function preStageRing(target, mode) {
  if (!target || !vis(target)) return;
  rafOff(); onLand = null;
  el = target; geo = null;
  const t = aim();
  if (t) { geo = { x: t.x, y: t.y, rw: t.rw, rh: t.rh }; paint(1); }
  const r = ring();
  if (r._raf) { cancelAnimationFrame(r._raf); r._raf = 0; }
  r.classList.toggle("waitclick", mode === "wait");
  r.classList.toggle("side", mode === "side");
  r.classList.toggle("explore", mode === "explore");
  r.classList.toggle("pill", mode === "pill");
  r.classList.remove("in-sync");
  if (noMotion()) {
    r.hidden = false; r.classList.add("vis");
    return;
  }
  r.style.transition = "none";
  r.classList.remove("vis");
  r.hidden = false;
  void r.offsetWidth;
  r.style.transition = "";
  r._raf = requestAnimationFrame(() => { r._raf = 0; r.classList.add("vis"); });
}
function exitSyncToSide() {
  syncExitAt = Date.now();
  clearTimeout(stepT); rafOff(); onLand = null; cardHold = 0; watchSync(false); clearWRing(); clearSyncDemoTick(); showWait("");
  cardShow(false);
  const closeBtn = document.querySelector("#syncView [data-syncclose]");
  const wasInSync = !!($("ecRing") && $("ecRing").classList.contains("in-sync"));
  if (isSyncOpen() && closeBtn) {
    phase = "syncClosing";
    /* Để vòng trong #syncView mờ dần cùng màn tải, không dựng trước màn tối bên dưới để lộ màn chính sáng rồi mới khoanh sidebar */
    ringShow(false, false, wasInSync);
    closeBtn.click();
    return;
  }
  if (isSyncPresent()) {
    phase = "syncClosing";
    ringShow(false, false, wasInSync);
    return;
  }
  enterSideAfterSync();
}
/* Sau khi kho tải đóng hẳn: dừng 1 nhịp ngắn trên màn hình sáng -> tối dần & thu tiêu điểm ôm sidebar -> hiện thẻ chữ */
function enterSideAfterSync() {
  clearTimeout(stepT); watchModal(false); watchSync(false); clearWRing(); showWait("");
  const aside = document.querySelector("aside");
  if (!aside || !vis(aside)) { finish(); return; }
  if (noMotion()) { enterSideIntro(true); return; }
  const rt = $("regTitle");
  if (rt && rt.classList.contains("collapsed")) rt.click();
  phase = "sideWait";
  const r = ring();
  if (r._raf) { cancelAnimationFrame(r._raf); r._raf = 0; }
  r.style.transition = "none";
  r.classList.remove("vis", "in-sync", "waitclick", "side", "explore", "pill");
  r.hidden = true;
  void r.offsetWidth;
  r.style.transition = "";
  stepT = setTimeout(() => {
    if (phase !== "sideWait") return;
    if (!vis(aside)) { finish(); return; }
    el = aside;
    const t = aim();
    if (t) {
      geo = { x: t.x, y: Math.max(4, t.y - 12), rw: t.rw + 28, rh: t.rh + 24 };
      cgeo = { x: t.cx, y: t.cy };
      if (r._raf) { cancelAnimationFrame(r._raf); r._raf = 0; }
      r.style.transition = "none";
      r.classList.remove("vis", "in-sync", "waitclick", "explore", "pill");
      r.classList.add("side");
      r.hidden = false;
      paint(1);
      void r.offsetWidth;
      r.style.transition = "";
    }
    enterSideIntro(false, 90, 440);
  }, 220);
}
function enterSideIntro(instant, delayMs, flyMs) {
  clearTimeout(stepT); watchModal(false); watchSync(false); clearWRing(); showWait(""); fade($("ecUniPop"), false); uniPopState = null; clearDemoRows();
  const aside = document.querySelector("aside");
  if (!aside || !vis(aside)) { finish(); return; }
  /* Nếu cột vùng đất đang thu gọn thì tự mở ra cho người dùng thấy đủ danh sách */
  const rt = $("regTitle");
  if (rt && rt.classList.contains("collapsed")) {
    rt.click();
    phase = "sidePrep";
    stepT = setTimeout(() => { if (phase === "sidePrep") enterSideIntro(true, delayMs); }, 180);
    return;
  }
  phase = "sideIntro"; el = aside;
  const t = L();
  landCard({
    step: t.of.replace("{a}", 3).replace("{b}", TOTAL_STEPS),
    h: t.sbH, d: t.sbD, chip: "",
    dots: { idx: 2, total: TOTAL_STEPS },
    prev: false, actAttr: "data-tnext", actLabel: t.next,
  }, instant, "side", delayMs, flyMs);
}

/* ---------- Bước 4: giới thiệu giao diện bên phải (<main>) + nhấn mạnh README + thử bấm Dùng ---------- */
function findUseBtns() {
  return [...document.querySelectorAll("#list .row button[data-use]")].filter(vis);
}
function pickUseBtn(excludeIdx) {
  const all = findUseBtns();
  const diff = excludeIdx !== undefined && excludeIdx !== "" ? all.filter(b => b.dataset.use !== String(excludeIdx)) : all;
  const fresh = diff.find(b => { const r = b.closest(".row"); return r && !r.classList.contains("inuse"); });
  return fresh || diff[0] || null;
}
/* Nếu người dùng chưa tải file nào: vẽ 2 dòng minh họa giống hệt dòng thật ngay trong #list (không ghi đĩa), xong tour tự dọn */
function clearDemoRows() {
  if (!demoActive) return;
  demoActive = false; demoUsed = -1; demoMode = "off";
  const listEl = $("list");
  /* Xóa cache _h của setListHTML trong app.js để render() vẽ lại danh sách thật */
  if (listEl) delete listEl._h;
  try { if (typeof render === "function") render(); } catch { }
}
function renderDemoRows(customNote) {
  const listEl = $("list"); if (!listEl) return;
  delete listEl._h;
  const t = L(), ui = (typeof UI !== "undefined" && UI[LANG()]) || (typeof UI !== "undefined" && UI.vi) || { readme: "README", use: "Dùng", inUse: "Đang dùng", pts: "điểm", pin: "", rename: "", del: "" };
  const ic = typeof ICON !== "undefined" ? ICON : "";
  const st = typeof STAR === "function" ? STAR(false) : "";
  const items = [{ name: t.dm1, pts: 263 }, { name: t.dm2, pts: 99 }];
  const rows = items.map((f, idx) => {
    const used = demoUsed === idx;
    return '<div class="row' + (used ? " inuse" : "") + '" data-tourdemo="1"><div class="ico">' + ic + '</div>'
      + '<div class="info"><b>' + esc2(f.name) + (used ? '<em class="uset">✓ ' + esc2(ui.inUse) + '</em>' : '') + '</b>'
      + '<small><span class="fn">waypoints.json</span><span class="pt"><i class="dot"> · </i>' + f.pts + ' ' + esc2(ui.pts) + '</span></small></div>'
      + '<button type="button" class="btn" data-rd="' + idx + '" title="README.txt">' + esc2(ui.readme) + '</button>'
      + '<button type="button" class="btn ren favb" data-fav="' + idx + '" tabindex="-1">' + st + '</button>'
      + '<button type="button" class="btn pri" data-use="' + idx + '">' + esc2(ui.use) + '</button>'
      + '</div>';
  }).join("");
  listEl.innerHTML = '<div class="ecDemoNote"><b>' + esc2(t.dmTag) + '</b><span>' + esc2(customNote || t.dmNote) + '</span></div>' + rows;
  const tools = $("tools");
  if (tools) tools.hidden = false;
  const subEl = $("sub");
  if (subEl && /\b0\b/.test(subEl.textContent || "")) subEl.textContent = subEl.textContent.replace(/\b0\b/, "2");
  demoActive = true; demoMode = "off";
}
function renderUnoffDemoRows() {
  const listEl = $("list"); if (!listEl) return;
  delete listEl._h;
  const t = L(), ui = (typeof UI !== "undefined" && UI[LANG()]) || (typeof UI !== "undefined" && UI.vi) || { read: "Đọc", use: "Dùng", pts: "điểm", pin: "Ghim", rename: "Đổi tên", move: "Chuyển mục", del: "Xóa" };
  const ic = typeof ICON !== "undefined" ? ICON : "";
  const st = typeof STAR === "function" ? STAR(false) : "";
  const pen = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65"><path stroke-linecap="round" stroke-linejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L6.832 19.82a4.5 4.5 0 0 1-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 0 1 1.13-1.897L16.863 4.487Zm0 0L19.5 7.125"/></svg>';
  const mv = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65"><path stroke-linecap="round" stroke-linejoin="round" d="M17.25 8.25 21 12m0 0-3.75 3.75M21 12H3"/></svg>';
  const del = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65"><path stroke-linecap="round" stroke-linejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0"/></svg>';
  const items = [{ name: t.unDm1, pts: 42 }, { name: t.unDm2, pts: 18 }];
  const rows = items.map((f, idx) =>
    '<div class="row" data-tourdemo="1"><div class="ico">' + ic + '</div>'
    + '<div class="info"><b>' + esc2(f.name) + '</b><small><span class="fn">waypoints.json</span><span class="pt"><i class="dot"> · </i>' + f.pts + ' ' + esc2(ui.pts) + '</span></small></div>'
    + '<button type="button" class="btn" data-rd="' + idx + '">' + esc2(ui.read || "Đọc") + '</button>'
    + '<button type="button" class="btn ren favb" tabindex="-1" title="' + esc2(ui.pin) + '">' + st + '</button>'
    + '<button type="button" class="btn pri" tabindex="-1">' + esc2(ui.use) + '</button>'
    + '<button type="button" class="btn ren" tabindex="-1" title="' + esc2(ui.rename) + '">' + pen + '</button>'
    + '<button type="button" class="btn ren" tabindex="-1" title="' + esc2(ui.move) + '">' + mv + '</button>'
    + '<button type="button" class="btn del" tabindex="-1" title="' + esc2(ui.del) + '">' + del + '</button>'
    + '</div>'
  ).join("");
  listEl.innerHTML = '<div class="ecDemoNote"><b>' + esc2(t.dmTag) + '</b><span>' + esc2(t.unDmNote) + '</span></div>' + rows;
  const subEl = $("sub");
  if (subEl && /\b0\b/.test(subEl.textContent || "")) subEl.textContent = subEl.textContent.replace(/\b0\b/, "2");
  demoActive = true; demoMode = "unoff";
}
/* Tìm tab/vùng có file thật (ưu tiên >=2 file + có README) để không nhảy bước khi lỡ dừng ở mục trống; nếu máy chưa có file nào thì bật dòng mẫu */
function findBestPopulatedTarget() {
  if (typeof S === "undefined" || typeof REGIONS === "undefined" || typeof cntOf !== "function") return null;
  const gMode = typeof ISG === "function" && ISG();
  const regOrder = [S.region, ...REGIONS.map(r => r.id)].filter((r, i, a) => r && a.indexOf(r) === i);
  let best = null;
  for (const r of regOrder) {
    if (typeof isUnofficial === "function" && isUnofficial(r)) continue;
    const isG = typeof ISGR === "function" && ISGR(r);
    if (gMode && !isG) continue;
    const eds = isG && typeof gEditions === "function" ? gEditions(r) : [S.lang];
    for (const ed of eds) {
      const ks = isG && typeof gKinds === "function" ? gKinds(r, ed) : (typeof kindsOf === "function" ? kindsOf(r) : []);
      for (const k of ks) {
        const n = cntOf(r, ed, k);
        if (!n) continue;
        let hasRd = typeof readmeOf === "function" && !!readmeOf(r, ed, k);
        if (!hasRd && typeof get === "function") {
          try { hasRd = get(r, ed, k).some(f => !!f.readme); } catch { }
        }
        const score = (n >= 2 ? 200 : 100) + (hasRd ? 80 : 0) + (r === S.region ? 20 : 0) + Math.min(n, 20);
        if (!best || score > best.score) best = { r, ed, k, isG, n, hasRd, score };
      }
    }
  }
  return best;
}
function ensureStep4Content() {
  /* Xóa từ khóa tìm kiếm nếu đang lọc mất hết file */
  if (typeof Q !== "undefined" && Q) {
    try { Q = ""; const qi = $("q"); if (qi) qi.value = ""; if (typeof render === "function") render(); } catch { }
  }
  /* Nếu dòng minh họa đang hiển thị sẵn và vẫn còn trong #list thì giữ nguyên */
  if (demoActive && document.querySelector("#list .row[data-tourdemo]")) return true;
  const curUses = findUseBtns().length;
  const curHasRd = !!document.querySelector("#list .row button[data-rd]");
  if (curUses >= 2 && curHasRd) return true;
  const best = findBestPopulatedTarget();
  if (best) {
    const needSwitch = curUses === 0 || (curUses < 2 && best.n >= 2) || (!curHasRd && best.hasRd);
    if (needSwitch) {
      demoActive = false; demoUsed = -1;
      S.region = best.r;
      if (best.isG) S.ed = best.ed;
      S.kind = best.k;
      S.area = "";
      try { if (typeof render === "function") render(); } catch { }
    }
    if (findUseBtns().length > 0) return true;
  }
  /* Máy chưa có file nào -> vẽ 2 dòng mẫu minh họa đầy đủ README + 2 nút Dùng */
  renderDemoRows();
  return true;
}
function mainSubSteps() {
  const t = L(), out = [];
  const af = $("afilter"), kf = $("kfilter"), tabs = $("tabs"), gbox = $("gbox");
  const isUnof = document.body.dataset.zone === "unof";
  const isGacha = document.documentElement.dataset.world === "gacha" && !isUnof;
  const hasSubFilter = (af && !af.hidden && vis(af)) || (kf && !kf.hidden && vis(kf));
  const filterNode = (isGacha && hasSubFilter && gbox && vis(gbox)) ? gbox : (tabs && vis(tabs) ? tabs : null);
  if (filterNode) {
    out.push({
      node: filterNode,
      h: isGacha ? t.m1hG : t.m1h,
      d: isUnof ? t.m1dU : (isGacha ? t.m1dG : t.m1d),
    });
  }
  const tools = $("tools");
  if (tools && !tools.hidden && vis(tools)) {
    out.push({ node: tools, h: t.m2h, d: t.m2d });
  }
  const useBtn = pickUseBtn("");
  const hasUse = !!useBtn;
  const rowEl = (useBtn && useBtn.closest(".row")) || document.querySelector("#list .row");
  const rdBtn = (rowEl && rowEl.querySelector("button[data-rd]")) || document.querySelector("#list .row button[data-rd]");
  if (hasUse && rowEl && rowEl.getBoundingClientRect().height > 2) {
    out.push({ node: rowEl, h: t.m3h, d: (rdBtn && vis(rdBtn)) ? t.m3dRd : t.m3d });
  }
  if (hasUse && rdBtn && vis(rdBtn)) {
    out.push({ node: rdBtn, h: t.mRdH, d: t.mRdD, isRd: true });
  } else if (!hasUse) {
    const emp = document.querySelector("#list .empty") || $("list");
    if (emp && vis(emp)) out.push({ node: emp, h: t.m3eH, d: t.m3eD });
  }
  return out;
}
function enterMainDetail(idx, instant, delayMs, flyMs) {
  clearTimeout(stepT); watchModal(false); watchSync(false); clearWRing(); showWait(""); fade($("ecUniPop"), false); uniPopState = null;
  if (idx < 0) { enterSideIntro(false); return; }
  ensureStep4Content();
  const list = mainSubSteps(), hasUse = !!pickUseBtn("");
  if (!list.length) { if (hasUse) enterUseIntro1(instant, delayMs); else finish(); return; }
  if (idx >= list.length) { if (hasUse) enterUseIntro1(instant, delayMs); else finish(); return; }
  phase = "mainDetail"; subIdx = idx; mainPaused = false; el = list[idx].node;
  const t = L(), totalDots = list.length + (hasUse ? 1 : 0), last = !hasUse && idx === list.length - 1;
  const stepLbl = t.of.replace("{a}", 4).replace("{b}", TOTAL_STEPS) + (totalDots > 1 ? " · " + (idx + 1) + "/" + totalDots : "");
  landCard({
    step: stepLbl,
    h: list[idx].h, d: list[idx].d, chip: list[idx].isRd ? labelOf(el) : "",
    dots: { idx, total: totalDots },
    prev: true,
    actAttr: "data-tnext",
    actLabel: last ? t.done : t.next,
  }, instant, false, delayMs, flyMs);
}
function enterUseIntro1(instant, delayMs) {
  clearTimeout(stepT); showWait("");
  if (!pickUseBtn("")) ensureStep4Content();
  const btn = pickUseBtn("");
  if (!btn) { finish(); return; }
  const hasRd = !!document.querySelector("#list .row button[data-rd]");
  phase = "useIntro1"; mainPaused = false; usedIdx1 = ""; usedSingle = false; el = btn;
  /* Hiện sẵn góc mô phỏng File Explorer của thư mục uni ngay khi vừa tắt README / chuyển sang bước Dùng để trực quan hơn */
  if (!uniPopState || uniPopState.empty) showUniPop(null, false, false);
  const t = L();
  landCard({
    step: t.of.replace("{a}", 4).replace("{b}", TOTAL_STEPS),
    h: t.u1H, d: hasRd ? t.u1D : t.u1DNoRd, chip: "",
    dots: { idx: 0, total: 2 },
    prev: mainSubSteps().length > 0,
    actAttr: "data-tgot",
    actLabel: t.got,
  }, instant, false, delayMs);
}
function enterUseWait1() {
  if (!pickUseBtn("")) ensureStep4Content();
  const btn = (el && vis(el)) ? el : pickUseBtn("");
  if (!btn) { finish(); return; }
  phase = "useWait1"; el = btn;
  cardShow(false);
  ringShow(true, "wait");
  fly(160);
  showWait(L().u1W);
}
function enterWakuReload(round) {
  clearTimeout(stepT); showWait("");
  phase = round === 1 ? "wkReload1" : "wkReload2";
  mainPaused = false; el = null;
  ringShow(false, false);
  const t = L(), isVi = LANG() === "vi", isWk = appDirTool() === "waku";
  const toolName = isWk ? "Waku" : "Unicore";
  const btnName = isWk ? (isVi ? "Nạp lộ trình" : "Load route") : "Load Items";
  const dirLbl = isWk ? "teleports" : "uni";
  dockCard({
    step: t.of.replace("{a}", 4).replace("{b}", TOTAL_STEPS),
    h: round === 1
      ? (isVi ? ("Bấm " + btnName + " trong " + toolName) : ("Click " + btnName + " in " + toolName))
      : (isVi ? ("Đổi file vẫn phải " + btnName + "!") : ("Click " + btnName + " after every switch!")),
    d: round === 1
      ? (isVi ? ("App đã chép file mới vào **" + dirLbl + "**, nhưng bạn **phải bấm nút " + btnName + "** đang sáng trong " + toolName + " thì nó mới nhận file mới nhé.") : ("Electro Cat updated **waypoints.json**, now **click " + btnName + "** inside " + toolName + " so it loads the new route."))
      : (isVi ? ("Cứ mỗi lần bấm **Dùng** sang bộ khác, bạn **vẫn phải bấm " + btnName + "** trong " + toolName + " để nạp lộ trình mới nhé.") : ("Every time you click **Use** on a different pack, you still need to click **" + btnName + "** in " + toolName + ".")),
    chip: "",
    dots: { idx: round === 1 ? 0 : 1, total: 2 },
    prev: false,
    aboveWk: true,
    actAttr: "",
    actLabel: "",
  });
}
function handleFirstUseDone(btn, idxStr) {
  clearTimeout(stepT);
  usedIdx1 = String(idxStr || "");
  const info = readUseInfo(btn, usedIdx1);
  phase = "useAfter1";
  cardShow(false); showWait("");
  stepT = setTimeout(() => {
    if (phase !== "useAfter1") return;
    /* Nếu chưa nối thư mục tool (với file thật), app tự mở modal cài đặt -> chờ đóng rồi mới tính */
    const dObj = curDirObj();
    if (!demoActive && (isAnyModal() || (dObj && !dObj.exists))) {
      if (isAnyModal()) { phase = "useIntro1"; mainPaused = true; ringShow(false, false); cardShow(false); }
      else enterUseIntro1(true);
      return;
    }
    /* Hiện góc mô phỏng File Explorer / Antiaddict ngay trong cửa sổ app */
    if (isAntiTool()) {
      aaInfo = { name: info.name || "Pack", sets: 1, points: info.points || 24, items: [{ name: info.name || "Pack", points: info.points || 24 }] };
      enterAaStep("single", "col");
      return;
    }
    showUniPop(info, false, true);
    enterWakuReload(1); return;
    stepT = setTimeout(() => {
      if (phase !== "useAfter1") return;
      const btn2 = pickUseBtn(usedIdx1);
      if (btn2) enterUseIntro2(btn2, false);
      else enterUseDone(true);
    }, noMotion() ? 0 : 480);
  }, noMotion() ? 0 : 220);
}
function enterUseIntro2(btn2, instant, delayMs) {
  clearTimeout(stepT); showWait("");
  if (!pickUseBtn(usedIdx1) && !pickUseBtn("")) ensureStep4Content();
  const b = (btn2 && vis(btn2)) ? btn2 : pickUseBtn(usedIdx1);
  if (!b) { enterUseDone(true); return; }
  phase = "useIntro2"; mainPaused = false; el = b;
  const t = L();
  landCard({
    step: t.of.replace("{a}", 4).replace("{b}", TOTAL_STEPS),
    h: t.u2H, d: t.u2D, chip: "",
    dots: { idx: 1, total: 2 },
    prev: false,
    actAttr: "data-tgot",
    actLabel: t.got,
  }, instant, false, delayMs);
}
function enterUseWait2() {
  const bdl = isAntiTool() ? $("aaBundle") : null;
  if (bdl && vis(bdl)) {
    phase = "useWait2"; el = bdl;
    cardShow(false);
    ringShow(true, "wait");
    fly(160);
    const up = $("ecUniPop");
    showWait((up && !up.hidden) ? "" : L().u2W);
    return;
  }
  if (!pickUseBtn(usedIdx1) && !pickUseBtn("")) ensureStep4Content();
  const b = (el && vis(el)) ? el : pickUseBtn(usedIdx1);
  if (!b) { enterUseDone(true); return; }
  phase = "useWait2"; el = b;
  cardShow(false);
  ringShow(true, "wait");
  fly(160);
  /* Khi góc Explorer đang hiện ở dưới trái thì không bật thêm thanh nhắc để tránh nhiều khung nổi */
  const up = $("ecUniPop");
  showWait((up && !up.hidden) ? "" : L().u2W);
}
function handleSecondUseDone(btn, idxStr) {
  clearTimeout(stepT);
  const info = readUseInfo(btn, idxStr);
  phase = "useAfter2";
  cardShow(false); showWait("");
  /* Cập nhật ngay trong góc File Explorer mô phỏng để người dùng thấy thanh tải xanh + file bị dán đè & lưu bản cũ */
  stepT = setTimeout(() => {
    if (phase !== "useAfter2") return;
    showUniPop(info, true, true);
    enterWakuReload(2); return;
    stepT = setTimeout(() => {
      if (phase !== "useAfter2") return;
      enterUseDone(false);
    }, noMotion() ? 0 : 620);
  }, noMotion() ? 0 : 140);
}
function enterUseDone(single) {
  clearTimeout(stepT); rafOff(); onLand = null; cardHold = 0; showWait("");
  usedSingle = !!single;
  phase = "useDone"; mainPaused = false; el = null;
  /* Gỡ màn tối để người dùng tự do bấm Dùng thỏa thích trên mọi dòng / mọi vùng và ngắm góc Explorer cập nhật trực tiếp */
  ringShow(false, false);
  const t = L();
  dockCard({
    step: t.of.replace("{a}", 4).replace("{b}", TOTAL_STEPS),
    h: t.uDoneH, d: usedSingle ? t.uDone1D : t.uDoneD, chip: "",
    dots: { idx: 1, total: 2 },
    prev: false,
    actAttr: "data-todrop",
    actLabel: t.u4next,
  });
}

/* ---------- Bước 5: Mô phỏng tải file .zip từ web Electro Cat -> mở Downloads Explorer -> kéo thả .zip vào app ---------- */
const EX_ZIP_SVG = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 5.2A1.7 1.7 0 0 1 3.7 3.5h4l1.5 1.8h7.1A1.7 1.7 0 0 1 18 7v7.8a1.7 1.7 0 0 1-1.7 1.7H3.7A1.7 1.7 0 0 1 2 14.8V5.2Z" fill="#dfa026"/><path d="M2 7.2h16v7.6a1.7 1.7 0 0 1-1.7 1.7H3.7A1.7 1.7 0 0 1 2 14.8V7.2Z" fill="#f3c959"/><path d="M9.4 7.2h1.2v1.2H9.4zm0 2.1h1.2v1.2H9.4zm0 2.1h1.2v1.2H9.4z" fill="#6b4b08"/><rect x="8.8" y="13" width="2.4" height="2.4" rx=".5" fill="#fff" stroke="#6b4b08" stroke-width=".9"/></svg>';
const CUR_SVG = '<svg class="ecCurArr" viewBox="0 0 24 24" aria-hidden="true"><path d="M4.2 2.5 4.2 19.6 8.9 15.1 12.1 21.5 14.6 20.2 11.4 13.9 17.8 13.7Z" fill="#fff" stroke="#14111a" stroke-width="1.6" stroke-linejoin="round"/></svg>';

function clearDropTimers() {
  dropTimers.forEach(id => clearTimeout(id));
  dropTimers = [];
}
function clearWdHighlights() {
  const w = $("ecWebDemo");
  if (w) w.querySelectorAll(".ecwd-hl").forEach(n => n.classList.remove("ecwd-hl"));
  const u = $("ecUniPop");
  if (u) u.querySelectorAll(".ec-wring").forEach(n => n.classList.remove("ec-wring"));
}
function clearDropDemo() {
  clearDropTimers();
  dropStage = 0; dropBusy = false; dropCtx = null;
  clearWdHighlights();
  ["ecWebDemo", "ecDropBar", "ecDropTip", "ecDropScrim", "ecCursor"].forEach(id => {
    const n = $(id);
    if (n) { clearTimeout(n._ft); if (n._raf) cancelAnimationFrame(n._raf); n.remove(); }
  });
  const dz = $("dz");
  if (dz && !dz.hidden) { dz.classList.remove("closing"); dz.hidden = true; }
  const tt = $("toast");
  if (tt) tt.classList.remove("ecTourToast");
}
function dropAt(ms, fn) {
  const id = setTimeout(() => { if (phase === "dropDemo") fn(); }, ms);
  dropTimers.push(id);
  return id;
}
function dropScrim() {
  let s = $("ecDropScrim");
  if (!s) {
    s = document.createElement("div");
    s.className = "ecDropScrim"; s.id = "ecDropScrim"; s.hidden = true;
    document.body.appendChild(s);
  }
  return s;
}
function dropTipBox() {
  let d = $("ecDropTip");
  if (!d) {
    d = document.createElement("div");
    d.className = "ecDropTip"; d.id = "ecDropTip"; d.setAttribute("role", "dialog"); d.hidden = true;
    document.body.appendChild(d);
  }
  return d;
}
function positionDropTip(tip, target) {
  if (!tip || !target) return;
  const f = zf(), W = innerWidth / f, H = innerHeight / f, m = 14, sp = 14;
  const r = target.getBoundingClientRect();
  const x = r.left / f, y = r.top / f, w = r.width / f, h = r.height / f;
  const tw = tip.offsetWidth || 344, th = tip.offsetHeight || 168;
  const clampX = v => Math.max(m, Math.min(Math.max(m, W - tw - m), v));
  const clampY = v => Math.max(m, Math.min(Math.max(m, H - th - m), v));
  let tx, ty;
  /* Ưu tiên đặt sát ngay phía trên nếu mục nằm gần đáy (như Downloads Explorer), hoặc ngay phía dưới / kế bên nút đang thao tác */
  if (y + h + sp + th <= H - m) {
    tx = clampX(x + w * 0.5 - tw * 0.5);
    ty = y + h + sp;
  } else if (y - sp - th >= m) {
    tx = clampX(x);
    ty = y - sp - th;
  } else if (x + w + sp + tw <= W - m) {
    tx = x + w + sp;
    ty = clampY(y + h * 0.5 - th * 0.5);
  } else {
    tx = clampX(x - sp - tw);
    ty = clampY(y + h * 0.5 - th * 0.5);
  }
  tip.style.transform = "translate3d(" + tx.toFixed(1) + "px," + ty.toFixed(1) + "px,0)";
}
function showDropTip(cfg) {
  const tip = dropTipBox(), sc = dropScrim(), t = L();
  tip.innerHTML =
    '<div class="tctop"><span>' + esc2(cfg.step) + '</span><button type="button" class="tcsk" data-tskip>' + esc2(t.skip) + '</button></div>'
    + '<h3>' + esc2(cfg.h) + '</h3>'
    + '<p>' + T(cfg.d) + '</p>'
    + '<div class="tcact"><button type="button" class="btn pri" data-dpnext>' + esc2(cfg.actLabel || t.got) + '</button></div>';
  tip.classList.toggle("center", !!cfg.center);
  if (cfg.center) {
    tip.style.transform = "";
    fade(sc, true, 340);
  } else {
    fade(sc, false, 280);
    if (tip.hidden) { tip.hidden = false; void tip.offsetWidth; }
    positionDropTip(tip, cfg.target);
  }
  fade(tip, true, 280);
}
function hideDropTip() {
  fade($("ecDropTip"), false, 260);
  fade($("ecDropScrim"), false, 260);
}
function ensureCursor() {
  let cur = $("ecCursor");
  if (!cur) {
    cur = document.createElement("div");
    cur.className = "ecCursor"; cur.id = "ecCursor"; cur.setAttribute("aria-hidden", "true");
    cur.innerHTML = '<span class="ecCurRip"></span>' + CUR_SVG + '<div class="ecDragGhost" id="ecDragGhost"></div>';
    document.body.appendChild(cur);
  }
  return cur;
}
function moveCursor(x, y, instant) {
  const cur = ensureCursor();
  const f = zf(), cx = x / f, cy = y / f;
  if (instant) {
    cur.style.transition = "none";
    cur.style.transform = "translate3d(" + cx.toFixed(1) + "px," + cy.toFixed(1) + "px,0)";
    cur.hidden = false;
    void cur.offsetWidth;
    cur.style.transition = "";
    cur.classList.add("vis");
    return;
  }
  cur.hidden = false;
  cur.classList.add("vis");
  cur.style.transform = "translate3d(" + cx.toFixed(1) + "px," + cy.toFixed(1) + "px,0)";
}
function centerOf(node) {
  if (!node) return { x: innerWidth * 0.5, y: innerHeight * 0.5 };
  const r = node.getBoundingClientRect();
  return { x: r.left + r.width * 0.5, y: r.top + r.height * 0.5 };
}
function pulseClick(node) {
  const cur = ensureCursor();
  cur.classList.add("down");
  cur.classList.remove("rip"); void cur.offsetWidth; cur.classList.add("rip");
  if (node) node.classList.add("press");
  setTimeout(() => { cur.classList.remove("down"); if (node) node.classList.remove("press"); }, 150);
}
function showDownloadsPop(zipName, folderName, sizeLbl) {
  const u = uniPop(), t = L();
  uniPopState = null;
  u.classList.add("dlmode");
  const sz = sizeLbl || "74 KB";
  u.innerHTML =
    '<div class="ecux-bar">'
    + '<div class="ecux-tab">' + EX_FOLDER_SVG + '<span>Downloads</span><span class="ecux-tx" aria-hidden="true">×</span></div>'
    + '<div class="ecux-win" aria-hidden="true"><svg viewBox="0 0 10 10"><path d="M1 5h8" stroke="currentColor" stroke-width="1.1"/></svg><svg viewBox="0 0 10 10"><rect x="1.5" y="1.5" width="7" height="7" rx=".8" fill="none" stroke="currentColor" stroke-width="1.1"/></svg><svg viewBox="0 0 10 10"><path d="M2 2l6 6M8 2L2 8" stroke="currentColor" stroke-width="1.1"/></svg></div>'
    + "</div>"
    + '<div class="ecux-nav">'
    + '<div class="ecux-arr" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M10.5 3.5 6 8l4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg><svg viewBox="0 0 16 16"><path d="M5.5 3.5 10 8l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg><svg viewBox="0 0 16 16"><path d="M3.5 10.5 8 6l4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg><svg viewBox="0 0 16 16"><path d="M13 8a5 5 0 1 1-1.3-3.4M13 3.2v2.4h-2.4" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg></div>'
    + '<div class="ecux-addr">' + EX_FOLDER_SVG + '<div class="ecux-crumbs"><span>C:</span><i>›</i><span>Users</span><i>›</i><b>Downloads</b></div></div>'
    + "</div>"
    + '<div class="ecux-body">'
    + '<div class="ecux-head"><span>' + esc2(t.exName) + "</span><span>" + esc2(t.exType) + "</span><span>" + esc2(t.exSize) + "</span></div>"
    + '<div class="ecux-row file" data-dlzip="1"><div class="ecux-name">' + EX_ZIP_SVG + '<span class="ecux-fn">' + esc2(zipName) + '</span><span class="ecux-cue ok">' + esc2(t.dpZipOk) + '</span></div><span class="ecux-tp">' + esc2(t.dpZipType) + '</span><span class="ecux-sz">' + esc2(sz) + '</span></div>'
    + '<div class="ecux-row bak nope"><div class="ecux-name">' + EX_FOLDER_SVG + '<span class="ecux-fn">' + esc2(folderName) + '</span><span class="ecux-cue no">' + esc2(t.dpFoldNo) + '</span></div><span class="ecux-tp">' + esc2(t.exFolder) + '</span><span class="ecux-sz"></span></div>'
    + "</div>"
    + '<div class="ecux-foot"><span>' + esc2(t.exItems.replace("{n}", 2)) + "</span><i>|</i><span>" + esc2(t.exSel) + "  " + esc2(sz) + "</span></div>";
  fade(u, true);
}
const WEB_REG_META = [
  ["Mondstadt", "01", 72, "#73e2b2"],
  ["Liyue", "02", 78, "#f0c27b"],
  ["Inazuma", "03", 84, "#b58cff"],
  ["Sumeru", "04", 90, "#9be06c"],
  ["Fontaine", "05", 78, "#75b8ff"],
  ["Natlan", "06", 78, "#ff966b"],
];
function buildMiniWeb(regId, regName, zipName, rowTitle, sizeLbl) {
  const t = L(), ui = (typeof UI !== "undefined" && UI[LANG()]) || (typeof UI !== "undefined" && UI.vi) || { le: "File chia lẻ", tong: "File tổng", tele: "Điểm Tele" };
  const langLabel = (typeof LANGS !== "undefined" && LANGS[LANG()]) || "Tiếng Việt";
  const regMeta = WEB_REG_META.find(m => m[0] === regId) || WEB_REG_META[2];
  const regCnt = regMeta[2], regColor = regMeta[3];
  const w = document.createElement("div");
  w.className = "ecWebDemo"; w.id = "ecWebDemo"; w.setAttribute("aria-hidden", "true");
  const dlIco = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11m-4.5-4.5L12 15l4.5-4.5M5 20h14"/></svg>';
  const sideRegs = WEB_REG_META.map(([id, , cnt]) =>
    '<div class="ecwd-sbr' + (id === regId ? " on" : "") + '"><i class="rico" data-r="' + id + '"></i><span>' + esc2(typeof regionName === "function" ? regionName(id) : id) + '</span><em>' + cnt + '</em></div>'
  ).join("");
  const regCards = WEB_REG_META.map(([id, idx, cnt]) =>
    '<div class="ecwd-card"' + (id === regId ? ' data-wd-reg="1"' : '') + '><span class="ecwd-idx">' + idx + '</span><span class="ecwd-em"><i class="rico" data-r="' + id + '"></i></span><span>' + esc2(typeof regionName === "function" ? regionName(id) : id) + '</span><em>' + cnt + ' file</em><span class="ecwd-arr">→</span></div>'
  ).join("");
  const langsBar = [["vi", "Tiếng Việt"], ["en", "English"], ["ru", "Русский"], ["pt", "Português"], ["zh", "中文"], ["ja", "日本語"]].map(([k, lbl]) =>
    '<span class="ecwd-seg' + (k === LANG() ? " on" : "") + '">' + lbl + '</span>'
  ).join("");
  const isVi = LANG() === "vi";
  const tongTitle = isVi ? ("Toàn Bộ " + regName + " Bản Gộp") : (regName + " · " + ui.tong);
  const teleTitle = isVi ? ("Toàn Bộ Điểm Dịch Chuyển " + regName) : (regName + " · " + (ui.tele || "Teleport"));
  w.innerHTML =
    '<div class="ecwd-chrome">'
    + '<div class="ecwd-tabs"><div class="ecwd-tab"><img src="img/ava-ec.jpg" alt=""><span>Electro Cat</span></div>'
    + '<div class="ecwd-win"><svg viewBox="0 0 10 10"><path d="M1 5h8" stroke="currentColor" stroke-width="1.1"/></svg><svg viewBox="0 0 10 10"><rect x="1.5" y="1.5" width="7" height="7" rx=".8" fill="none" stroke="currentColor" stroke-width="1.1"/></svg><svg viewBox="0 0 10 10"><path d="M2 2l6 6M8 2L2 8" stroke="currentColor" stroke-width="1.1"/></svg></div></div>'
    + '<div class="ecwd-bar"><div class="ecwd-url"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg><span id="ecwdUrl">pxtk08.github.io/Electro-Cat-Web/</span></div>'
    + '<div class="ecwd-dlbtn" id="ecwdDlBtn">' + dlIco + '</div>'
    + '<div class="ecwd-dlpop" id="ecwdDlPop"><div class="ecwd-dlpop-hd"><span>Downloads</span><span>' + esc2(sizeLbl) + '</span></div>'
    + '<div class="ecwd-dlpop-row">' + EX_ZIP_SVG + '<div class="ecwd-dlpop-meta"><b>' + esc2(zipName) + '</b><small id="ecwdDlSub">' + esc2(sizeLbl) + ' · 0%</small><div class="ecwd-dlbar"><i></i></div></div></div></div>'
    + '</div></div>'
    + '<div class="ecwd-view" id="ecwdView" style="--rc:' + regColor + '">'
    + '<div class="ecwd-dock">'
    + '<div class="ecwd-brand"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg><img src="img/ava-ec.jpg" alt=""><span>Electro Cat</span></div>'
    + '<div class="ecwd-links"><span class="ecwd-lnk" data-wd-nav="files">' + esc2(t.dpWebFiles) + '</span><span class="ecwd-lnk">App</span><span class="ecwd-lnk">' + esc2(t.dpWebGuide || "Guide") + '</span><span class="ecwd-lnk">FAQ</span></div>'
    + '<div class="ecwd-sb"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><span>' + esc2(regName) + '…</span><kbd>/</kbd></div>'
    + '<div class="ecwd-lg"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg><span>' + esc2(langLabel) + '</span></div>'
    + '</div>'
    /* Page 1: Homepage matching live Electro-Cat-Web */
    + '<div class="ecwd-pg on" data-wd-pg="home">'
    + '<div class="ecwd-hero"><h1>' + esc2(t.dpWebHero) + '<span>Electro Cat</span></h1><p>' + esc2(t.dpWebSub) + '</p>'
    + '<div class="ecwd-act"><div class="ecwd-go" data-wd-go="1">' + esc2(t.dpWebGo) + '</div><div class="ecwd-gh">App</div><div class="ecwd-gh flat">Discord ↗</div></div>'
    + '<div class="ecwd-stat">' + esc2(t.dpWebStat || "") + '</div></div>'
    + '<div class="ecwd-show">'
    + '<div class="ecwd-mock"><div class="ecwd-mkhd"><img src="img/ava-ec.jpg" alt=""><b>Electro Cat - By pxtk.08</b><span>' + esc2(langLabel) + '</span></div>'
    + '<div class="ecwd-mkbd"><div class="ecwd-mkside"><i><b class="rico" data-r="Mondstadt"></b>Mondstadt</i><i><b class="rico" data-r="Liyue"></b>Liyue</i><i class="on"><b class="rico" data-r="Inazuma"></b>Inazuma</i><i><b class="rico" data-r="Sumeru"></b>Sumeru</i><i><b class="rico" data-r="Fontaine"></b>Fontaine</i></div>'
    + '<div class="ecwd-mkmain"><div class="ecwd-mktit"><i class="rico" data-r="Inazuma"></i>Inazuma</div>'
    + '<div class="ecwd-mkrow"><div><b>1. Full Inazuma Quest</b><small>waypoints.json · 485 pts</small></div><em>' + esc2(ui.use || "Dùng") + '</em></div>'
    + '<div class="ecwd-mkrow"><div><b>2. Chests (5 Islands)</b><small>waypoints.json · 79 pts</small></div><em>' + esc2(ui.use || "Dùng") + '</em></div>'
    + '<div class="ecwd-mkrow"><div><b>3. Combat Chests</b><small>waypoints.json · 263 pts</small></div><em>' + esc2(ui.use || "Dùng") + '</em></div></div></div></div>'
    + '<div class="ecwd-sidebox"><div class="ecwd-sbhd"><b>' + esc2(t.dpWebFiles) + '</b><span>' + esc2(t.dpWebAll || "") + '</span></div>' + sideRegs + '</div>'
    + '</div></div>'
    /* Page 2: Kho File 2-column region grid */
    + '<div class="ecwd-pg" data-wd-pg="files"><div class="ecwd-box"><h2>' + esc2(t.dpWebFiles) + '</h2><p class="sub">' + esc2(t.dpWebFSub || t.dpWebSub) + '</p><div class="ecwd-grid">' + regCards + '</div></div></div>'
    /* Page 3: Region File Download Page */
    + '<div class="ecwd-pg" data-wd-pg="region"><div class="ecwd-box">'
    + '<div class="ecwd-crumb">' + esc2(t.dpWebFiles) + ' / <b>' + esc2(regName) + '</b></div>'
    + '<div class="ecwd-rhead"><div class="ecwd-rl"><div class="ecwd-rem"><i class="rico" data-r="' + regId + '"></i></div><div><h2>' + esc2(regName) + '</h2><small>' + regCnt + ' file · 6 ' + (isVi ? 'ngôn ngữ' : 'languages') + '</small></div></div><div class="ecwd-segs">' + langsBar + '</div></div>'
    + '<div class="ecwd-sec"><div class="ecwd-sechd"><i>01</i><b>' + esc2(ui.tong || "File tổng") + '</b></div><div class="ecwd-secdesc">' + (isVi ? 'Bản Unsplit: toàn bộ điểm của vùng gộp trong một file.' : 'Unsplit: all waypoints in one file.') + '</div>'
    + '<div class="ecwd-frow"><span class="ecwd-chk"></span><div class="ecwd-fi"><h3>' + esc2(tongTitle) + '</h3><p>71 KB · 05/12/2026</p></div><div class="ecwd-btns"><div class="ecwd-dl">' + dlIco + esc2(t.dpWebDl) + '</div><div class="ecwd-subbtn">Link</div><div class="ecwd-subbtn">SHA-256</div></div></div></div>'
    + '<div class="ecwd-sec"><div class="ecwd-sechd"><i>02</i><b>' + esc2(ui.le || "File chia lẻ") + '</b></div><div class="ecwd-secdesc">' + (isVi ? 'Bản Split: điểm được tách theo nhóm (Rương, Đánh Quái…) bên trong file.' : 'Split: grouped by Chests, Combat, Seelies inside the archive.') + '</div>'
    + '<div class="ecwd-frow" data-wd-frow="1"><span class="ecwd-chk"></span><div class="ecwd-fi"><h3>' + esc2(rowTitle) + '</h3><p>' + esc2(sizeLbl) + ' · 05/12/2026</p></div><div class="ecwd-btns"><div class="ecwd-dl" data-wd-dl="1">' + dlIco + esc2(t.dpWebDl) + '</div><div class="ecwd-subbtn">Link</div><div class="ecwd-subbtn">SHA-256</div></div></div></div>'
    + '<div class="ecwd-sec"><div class="ecwd-sechd"><i>03</i><b>' + esc2(ui.tele || "Điểm Tele") + '</b></div><div class="ecwd-secdesc">' + (isVi ? 'Toàn bộ điểm tele.' : 'All teleport waypoints.') + '</div>'
    + '<div class="ecwd-frow"><span class="ecwd-chk"></span><div class="ecwd-fi"><h3>' + esc2(teleTitle) + '</h3><p>3 KB · 05/12/2026</p></div><div class="ecwd-btns"><div class="ecwd-dl">' + dlIco + esc2(t.dpWebDl) + '</div><div class="ecwd-subbtn">Link</div><div class="ecwd-subbtn">SHA-256</div></div></div></div>'
    + '</div></div>'
    + '</div>';
  return w;
}
function enterDropDone() {
  clearDropTimers();
  dropStage = 0; dropBusy = false; dropCtx = null;
  clearWdHighlights();
  ["ecWebDemo", "ecDropBar", "ecDropTip", "ecDropScrim", "ecCursor"].forEach(id => {
    const n = $(id);
    if (n) { clearTimeout(n._ft); if (n._raf) cancelAnimationFrame(n._raf); n.remove(); }
  });
  phase = "dropDone"; el = null; mainPaused = false;
  ringShow(false, false);
  const t = L();
  dockCard({
    step: t.of.replace("{a}", 5).replace("{b}", TOTAL_STEPS),
    h: t.dpDoneH, d: t.dpDoneD, chip: "",
    dots: { idx: 4, total: TOTAL_STEPS },
    leftAttr: "data-dropreplay", leftLabel: t.dpReplay,
    actAttr: "data-tounoff", actLabel: t.u5next,
  });
}
function pickDropTargetRegion() {
  const cur = typeof S !== "undefined" ? S.region : "";
  const pref = ["Inazuma", "Fontaine", "Mondstadt", "Liyue", "Sumeru", "Natlan"].filter(r => r !== cur);
  if (typeof cntOf === "function" && typeof S !== "undefined") {
    for (const r of pref) {
      if (cntOf(r, S.lang, "le") > 0) return r;
    }
  }
  return cur === "Inazuma" ? "Fontaine" : "Inazuma";
}
function advanceDropStage() {
  if (phase !== "dropDemo" || dropBusy || !dropCtx) return;
  const ctx = dropCtx, t = L();
  const stepLbl = t.of.replace("{a}", 5).replace("{b}", TOTAL_STEPS);
  dropBusy = true;
  hideDropTip();
  clearWdHighlights();

  if (dropStage === 0) {
    /* Đóng khung giới thiệu -> khoanh nút Vào kho file & đặt khung chỉ dẫn ngay cạnh nút */
    dropAt(300, () => {
      const goBtn = ctx.web.querySelector("[data-wd-go]");
      if (goBtn) goBtn.classList.add("ecwd-hl");
      dropStage = 1; dropBusy = false;
      showDropTip({ step: stepLbl, h: t.dpTip1H, d: t.dpTip1D, target: goBtn, actLabel: t.got });
    });
    return;
  }

  if (dropStage === 1) {
    /* Thao tác bấm Vào kho file -> chuyển sang trang Kho File -> đặt khung chỉ dẫn ngay cạnh thẻ vùng */
    dropAt(180, () => {
      const goBtn = ctx.web.querySelector("[data-wd-go]");
      const pt = centerOf(goBtn);
      moveCursor(pt.x + 90, pt.y + 70, true);
      dropAt(70, () => moveCursor(pt.x, pt.y, false));
      dropAt(1060, () => {
        pulseClick(goBtn);
        dropAt(340, () => {
          ctx.showPg("files");
          const cur = $("ecCursor"); if (cur) cur.classList.remove("vis");
          dropAt(440, () => {
            const rc = ctx.web.querySelector("[data-wd-reg]");
            if (rc) rc.classList.add("hl", "ecwd-hl");
            dropStage = 2; dropBusy = false;
            showDropTip({ step: stepLbl, h: t.dpTip2H, d: t.dpTip2D.replace("{reg}", ctx.regName), target: rc, actLabel: t.got });
          });
        });
      });
    });
    return;
  }

  if (dropStage === 2) {
    /* Thao tác bấm thẻ vùng -> mở trang tải vùng -> đặt khung chỉ dẫn ngay cạnh nút Tải */
    dropAt(180, () => {
      const rc = ctx.web.querySelector("[data-wd-reg]");
      const pt = centerOf(rc);
      moveCursor(pt.x + 100, pt.y + 70, true);
      dropAt(70, () => moveCursor(pt.x, pt.y, false));
      dropAt(1040, () => {
        pulseClick(rc);
        dropAt(360, () => {
          ctx.showPg("region");
          const cur = $("ecCursor"); if (cur) cur.classList.remove("vis");
          dropAt(480, () => {
            const dl = ctx.web.querySelector("[data-wd-dl]"), fr = ctx.web.querySelector("[data-wd-frow]");
            if (fr) fr.classList.add("hl");
            if (dl) dl.classList.add("pri", "ecwd-hl");
            dropStage = 3; dropBusy = false;
            showDropTip({ step: stepLbl, h: t.dpTip3H, d: t.dpTip3D, target: dl || fr, actLabel: t.got });
          });
        });
      });
    });
    return;
  }

  if (dropStage === 3) {
    /* Bấm nút Tải -> trình duyệt tải xong .zip -> đóng web mượt -> mở Downloads Explorer & đặt chỉ dẫn sát bên */
    dropAt(180, () => {
      const dl = ctx.web.querySelector("[data-wd-dl]");
      const pt = centerOf(dl);
      moveCursor(pt.x - 100, pt.y + 65, true);
      dropAt(70, () => moveCursor(pt.x, pt.y, false));
      dropAt(1040, () => {
        pulseClick(dl);
        const pop = ctx.web.querySelector("#ecwdDlPop"), sub = ctx.web.querySelector("#ecwdDlSub");
        if (pop) {
          pop.classList.add("vis");
          dropAt(140, () => { pop.classList.add("run"); if (sub) sub.textContent = ctx.sizeLbl + " · 64%"; });
          dropAt(1560, () => {
            pop.classList.add("ok");
            if (sub) sub.textContent = ctx.sizeLbl + " · ✓ " + t.dpWebDlDone;
            const ic = ctx.web.querySelector("#ecwdDlBtn");
            if (ic) ic.classList.add("done");
          });
        }
        /* Giữ trạng thái Đã tải xong 1 nhịp rồi đóng mượt cửa sổ web (0.48s fade/scale êm) */
        dropAt(2650, () => {
          const cur = $("ecCursor"); if (cur) cur.classList.remove("vis");
          ctx.web.classList.add("closing");
          ctx.web.classList.remove("vis");
          dropAt(520, () => {
            if (ctx.web.parentNode) ctx.web.remove();
            dropAt(220, () => {
              showDownloadsPop(ctx.zipName, ctx.zipBase, ctx.sizeLbl);
              dropAt(420, () => {
                const zipRow = document.querySelector('#ecUniPop [data-dlzip="1"]');
                if (zipRow) zipRow.classList.add("ec-wring");
                dropStage = 4; dropBusy = false;
                showDropTip({ step: stepLbl, h: t.dpTip4H, d: t.dpTip4D, target: $("ecUniPop"), actLabel: t.dpDropAct });
              });
            });
          });
        });
      });
    });
    return;
  }

  if (dropStage === 4) {
    /* Kéo thẳng file .zip (không giải nén) vào giữa cửa sổ app -> thả -> mở đúng vùng + hiện thông báo */
    dropAt(220, () => {
      const zipRow = document.querySelector('#ecUniPop [data-dlzip="1"]');
      const pt = centerOf(zipRow);
      moveCursor(pt.x + 120, pt.y - 80, true);
      dropAt(80, () => moveCursor(pt.x - 40, pt.y, false));
      dropAt(1080, () => {
        const cur = ensureCursor(), gh = $("ecDragGhost");
        cur.classList.add("down", "drag");
        if (gh) {
          gh.innerHTML = EX_ZIP_SVG + "<span>" + esc2(ctx.zipName) + "</span><em>.zip</em>";
          gh.classList.add("vis");
        }
        const dz = $("dz");
        if (dz) {
          dz.innerHTML = esc2(ctx.ui.dropAuto) + "<small>" + esc2(ctx.zipName) + "</small><small>" + esc2(ctx.ui.dropHint || "") + "</small>";
          if (typeof ecOpen === "function") ecOpen(dz); else dz.hidden = false;
        }
        dropAt(220, () => moveCursor(innerWidth * 0.52, innerHeight * 0.52, false));
      });
      dropAt(2850, () => {
        const cur = $("ecCursor"), gh = $("ecDragGhost"), dz = $("dz");
        if (gh) gh.classList.remove("vis");
        if (cur) { cur.classList.remove("down", "drag"); cur.classList.add("rip"); }
        if (dz && !dz.hidden) { if (typeof ecClose === "function") ecClose(dz); else dz.hidden = true; }
        fade($("ecUniPop"), false, 320);
        dropAt(280, () => { if (cur) cur.classList.remove("vis"); });
      });
      dropAt(3400, () => {
        if (typeof S !== "undefined" && typeof render === "function") {
          clearDemoRows();
          S.region = ctx.targetReg;
          S.kind = "le";
          S.area = "";
          if (typeof ISGR === "function" && ISGR(ctx.targetReg) && typeof gEdOf === "function") S.ed = gEdOf(ctx.targetReg);
          render();
          if (!findUseBtns().length) renderDemoRows(t.dmDropNote);
        }
        try {
          const langTxt = (typeof LANGS !== "undefined" && LANGS[LANG()]) || LANG();
          const rows = [{ t: ctx.zipBase, s: ctx.regName + " › " + langTxt + " › " + ctx.ui.le, n: "+14" }];
          if (typeof toast === "function") {
            toast({ title: (ctx.ui.imp || "Đã nhập gói dữ liệu") + ": 1", rows, compact: true }, false, "ok");
            const tt = $("toast");
            if (tt) tt.classList.add("ecTourToast");
          }
        } catch { }
        dropAt(580, () => enterDropDone());
      });
    });
  }
}
function enterDropDemo() {
  clearTimeout(stepT); clearDropDemo(); rafOff(); onLand = null; cardHold = 0; showWait("");
  cardShow(false); ringShow(false, false); fade($("ecUniPop"), false, 300);
  const ttOld = $("toast");
  if (ttOld && !ttOld.classList.contains("err")) { clearTimeout(ttOld._t); ttOld.hidden = true; ttOld.classList.remove("out", "ecTourToast"); }

  phase = "dropDemo"; el = null; mainPaused = false; dropStage = 0; dropBusy = true;
  const t = L();
  const ui = (typeof UI !== "undefined" && UI[LANG()]) || (typeof UI !== "undefined" && UI.vi) || { imp: "Đã nhập gói dữ liệu", le: "File chia lẻ", dropAuto: "Thả file .zip vào đây", dropHint: "" };
  const targetReg = pickDropTargetRegion();
  dropTargetReg = targetReg;
  const regName = typeof regionName === "function" ? regionName(targetReg) : targetReg;
  const isVi = LANG() === "vi";
  const rowTitle = isVi ? ("Toàn Bộ " + regName + " Bản Chia") : (regName + " - " + ui.le);
  const zipBase = isVi ? rowTitle : (regName + " - " + ui.le + " (" + LANG().toUpperCase() + ")");
  const zipName = zipBase + ".zip";
  const sizeLbl = targetReg === "Fontaine" ? "68 KB" : "74 KB";

  if (noMotion()) {
    enterDropDone();
    return;
  }

  /* Dựng trước DOM bản web mini trong trạng thái ẩn để tách tạo DOM khỏi nhịp fade-in (tránh giật khung hình) */
  dropAt(160, () => {
    const web = buildMiniWeb(targetReg, regName, zipName, rowTitle, sizeLbl);
    document.body.appendChild(web);

    const showPg = name => {
      web.querySelectorAll(".ecwd-pg").forEach(p => p.classList.toggle("on", p.dataset.wdPg === name));
      const navF = web.querySelector('[data-wd-nav="files"]');
      if (navF) navF.classList.toggle("on", name !== "home");
      const u = web.querySelector("#ecwdUrl");
      if (u) u.textContent = name === "home" ? "pxtk08.github.io/Electro-Cat-Web/" : name === "files" ? "pxtk08.github.io/Electro-Cat-Web/#/files" : "pxtk08.github.io/Electro-Cat-Web/#/r/" + targetReg;
    };
    dropCtx = { web, showPg, targetReg, regName, zipBase, zipName, sizeLbl, ui };

    dropAt(300, () => {
      web.classList.add("vis");
      /* Sau khi web hiện rõ (~560ms), bật hộp thoại giới thiệu cách tải từ web khi mục tải trong app gặp lỗi */
      dropAt(560, () => {
        dropStage = 0; dropBusy = false;
        showDropTip({
          center: true,
          step: t.of.replace("{a}", 5).replace("{b}", TOTAL_STEPS),
          h: t.dpIntroH,
          d: t.dpIntroD,
          actLabel: t.got,
        });
      });
    });
  });
}

/* ---------- Bước 6: Mục File Không Chính Thức (thu gọn mục chính -> mở mục -> tự mở bảng danh mục -> xem file -> mô phỏng kéo .zip, đổi tên ✎, chuyển mục →) ---------- */
function saveOfficialReturn() {
  if (unoffWasCollapsed === null && typeof S !== "undefined") unoffWasCollapsed = !!S.regsCollapsed;
  if (unoffReturn || typeof S === "undefined") return;
  if (typeof isUnofficial === "function" && isUnofficial(S.region)) return;
  unoffReturn = { region: S.region, kind: S.kind, ed: S.ed, area: S.area };
}
function restoreOfficialReturn() {
  if (!unoffReturn || typeof S === "undefined") return;
  const r = unoffReturn; unoffReturn = null;
  clearDemoRows();
  S.region = r.region; S.kind = r.kind; S.ed = r.ed; S.area = r.area || ""; S.pickOpen = false;
  try { if (typeof render === "function") render(); } catch { }
}
function setOfficialCollapsed(wantCollapsed, guardPhase, done) {
  const rt = $("regTitle");
  const curCollapsed = typeof S !== "undefined" ? !!S.regsCollapsed : (rt ? rt.classList.contains("collapsed") : false);
  if (!rt || curCollapsed === !!wantCollapsed) { done && done(); return; }
  /* Nếu sidebar đang chạy animation thu/mở (S.regsBusy), đợi nhả cờ rồi mới bấm để không bị nuốt click khi bấm Quay lại/Tiếp tục nhanh */
  if (typeof S !== "undefined" && S.regsBusy) {
    stepT = setTimeout(() => {
      if (guardPhase && phase !== guardPhase) return;
      setOfficialCollapsed(wantCollapsed, guardPhase, done);
    }, 90);
    return;
  }
  rt.click();
  stepT = setTimeout(() => {
    if (guardPhase && phase !== guardPhase) return;
    done && done();
  }, noMotion() ? 40 : 520);
}
function ensureUnoffRows() {
  if (!document.querySelector("#list .row")) renderUnoffDemoRows();
}
function clearUnoffSimTimers() {
  unoffSimTimers.forEach(id => clearTimeout(id));
  unoffSimTimers = [];
  unoffSimRunning = false;
}
function clearUnoffSim() {
  clearUnoffSimTimers();
  unoffSimStage = "";
  const sp = $("ecSimPop");
  if (sp) { clearTimeout(sp._ft); if (sp._raf) cancelAnimationFrame(sp._raf); sp.remove(); }
  const cur = $("ecCursor");
  if (cur && phase !== "dropDemo") { clearTimeout(cur._ft); cur.remove(); }
  document.querySelectorAll('#list .row[data-unsim="1"]').forEach(n => n.remove());
  const dz = $("dz");
  if (dz && !dz.hidden && phase !== "dropDemo") { dz.classList.remove("closing"); dz.hidden = true; }
  const up = $("ecUniPop");
  if (up && up.classList.contains("dlmode") && phase !== "dropDemo") fade(up, false, 240);
  const tt = $("toast");
  if (tt && tt.classList.contains("ecTourToast") && phase !== "dropDone") {
    clearTimeout(tt._t); tt.hidden = true; tt.classList.remove("out", "ecTourToast");
  }
}
function unoffSimAt(ms, fn) {
  const id = setTimeout(() => { if (phase === "unoffSim") fn(); }, ms);
  unoffSimTimers.push(id);
  return id;
}
function simPopBox() {
  let p = $("ecSimPop");
  if (!p) {
    p = document.createElement("div");
    p.className = "ecSimPop"; p.id = "ecSimPop"; p.setAttribute("aria-hidden", "true"); p.hidden = true;
    document.body.appendChild(p);
  }
  return p;
}
function placeSimPop(pop, anchor) {
  if (!pop || !anchor) return;
  const f = zf(), W = innerWidth / f, H = innerHeight / f, m = 14;
  const r = anchor.getBoundingClientRect();
  const pw = pop.offsetWidth || 280, ph = pop.offsetHeight || 110;
  const x = Math.max(m, Math.min(W - pw - m, r.right / f - pw));
  let y = r.bottom / f + 10;
  if (y + ph > H - m) y = Math.max(m, r.top / f - ph - 10);
  pop.style.left = x.toFixed(1) + "px";
  pop.style.top = y.toFixed(1) + "px";
}
function makeUnoffSimRow(titleText) {
  const ui = (typeof UI !== "undefined" && UI[LANG()]) || (typeof UI !== "undefined" && UI.vi) || { read: "Đọc", use: "Dùng", pts: "điểm", pin: "Ghim", rename: "Đổi tên", move: "Chuyển mục", del: "Xóa" };
  const ic = typeof ICON !== "undefined" ? ICON : "";
  const st = typeof STAR === "function" ? STAR(false) : "";
  const pen = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65"><path stroke-linecap="round" stroke-linejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L6.832 19.82a4.5 4.5 0 0 1-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 0 1 1.13-1.897L16.863 4.487Zm0 0L19.5 7.125"/></svg>';
  const mv = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65"><path stroke-linecap="round" stroke-linejoin="round" d="M17.25 8.25 21 12m0 0-3.75 3.75M21 12H3"/></svg>';
  const del = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65"><path stroke-linecap="round" stroke-linejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0"/></svg>';
  const row = document.createElement("div");
  row.className = noMotion() ? "row" : "row ec-sim-in";
  row.dataset.tourdemo = "1";
  row.dataset.unsim = "1";
  row.innerHTML =
    '<div class="ico">' + ic + '</div>'
    + '<div class="info"><b data-simname="1">' + esc2(titleText) + '</b><small><span class="fn">waypoints.json</span><span class="pt"><i class="dot"> · </i>36 ' + esc2(ui.pts) + '</span></small></div>'
    + '<button type="button" class="btn ren favb" tabindex="-1" title="' + esc2(ui.pin) + '">' + st + '</button>'
    + '<button type="button" class="btn pri" tabindex="-1">' + esc2(ui.use) + '</button>'
    + '<button type="button" class="btn ren" data-simren="1" tabindex="-1" title="' + esc2(ui.rename) + '">' + pen + '</button>'
    + '<button type="button" class="btn ren" data-simmv="1" tabindex="-1" title="' + esc2(ui.move) + '">' + mv + '</button>'
    + '<button type="button" class="btn del" tabindex="-1" title="' + esc2(ui.del) + '">' + del + '</button>';
  return row;
}
function ensureUnoffSimRow(titleText) {
  let row = document.querySelector('#list .row[data-unsim="1"]');
  if (row) {
    const nm = row.querySelector('[data-simname="1"]');
    if (nm && titleText) nm.textContent = titleText;
    row.classList.remove("ec-sim-out");
    return row;
  }
  const listEl = $("list");
  if (!listEl) return null;
  row = makeUnoffSimRow(titleText || L().unRenOrig);
  const note = listEl.querySelector(".ecDemoNote");
  if (note && note.nextSibling) listEl.insertBefore(row, note.nextSibling);
  else if (note) listEl.appendChild(row);
  else listEl.insertBefore(row, listEl.firstChild);
  return row;
}
function enterUnoffIntro(instant, delayMs) {
  clearTimeout(stepT); clearDropDemo(); clearUnoffSim(); watchModal(false); watchSync(false); clearWRing(); showWait("");
  fade($("ecUniPop"), false, 280); fade($("ecThBar"), false, 280);
  const ttOld = $("toast");
  if (ttOld && !ttOld.classList.contains("err")) { clearTimeout(ttOld._t); ttOld.hidden = true; ttOld.classList.remove("out", "ecTourToast"); }
  saveOfficialReturn();
  const u = $("unoff");
  if (!u || !vis(u)) { enterThemeFromUnoff(); return; }
  /* Thu nhỏ danh sách mục chính thức trước -> đợi thu gọn xong hoàn toàn rồi mới khoanh vào File Không Chính Thức */
  const rt = $("regTitle");
  const needCollapse = rt && (typeof S !== "undefined" ? !S.regsCollapsed : !rt.classList.contains("collapsed"));
  const focusUnoff = () => {
    const u2 = $("unoff");
    if (!u2 || !vis(u2)) { enterThemeFromUnoff(); return; }
    try { u2.scrollIntoView({ block: "nearest", behavior: "auto" }); } catch { }
    phase = "unoffIntro"; el = u2; mainPaused = false;
    const t = L();
    landCard({
      step: t.of.replace("{a}", 6).replace("{b}", TOTAL_STEPS) + " · 1/6",
      h: t.un1H, d: t.un1D, chip: (u2.querySelector("b") && u2.querySelector("b").textContent.trim()) || "",
      dots: { idx: 0, total: 6 },
      prev: false, actAttr: "data-tnext", actLabel: t.next,
    }, true, false, delayMs || 90);
  };
  if (needCollapse) {
    cardShow(false); ringShow(false, false);
    phase = "unoffPrep"; el = null;
    setOfficialCollapsed(true, "unoffPrep", focusUnoff);
    return;
  }
  focusUnoff();
}
function openUnoffView() {
  if (typeof S === "undefined" || typeof UNOFFICIAL === "undefined") return;
  saveOfficialReturn();
  clearDemoRows();
  S.region = UNOFFICIAL.id;
  S.pickOpen = false;
  S.area = "";
  /* Luôn mở ở mục Khác trước để mạch minh họa kéo thả -> đổi tên -> chuyển sang Mondstadt luôn khớp */
  S.kind = "Other";
  try { if (typeof render === "function") render(); } catch { }
  ensureUnoffRows();
}
function enterUnoffOpen() {
  clearTimeout(stepT); clearUnoffSimTimers(); clearWRing(); showWait("");
  cardShow(false); ringShow(false, false);
  phase = "unoffOpenWait"; el = null;
  /* Đợi vòng khoanh cũ quanh #unoff tắt hoàn toàn trước khi đổi sang Không Chính Thức
     (vì dòng vùng chính thức đang ghim biến mất sẽ làm #unoff nhích lên -> hết bị vòng khoanh lệch vị trí) */
  const switchNow = () => {
    if (phase !== "unoffOpenWait") return;
    if (typeof isUnofficial === "function" && typeof S !== "undefined" && !isUnofficial(S.region)) openUnoffView();
    else ensureUnoffRows();
    /* Sau khi vào mục Không Chính Thức, dừng 1 nhịp trên màn hình sáng (bảng Danh mục còn đóng) rồi mới trỏ bấm mở Danh mục */
    stepT = setTimeout(() => {
      if (phase !== "unoffOpenWait") return;
      enterUnoffDetail(0, true, 80);
    }, noMotion() ? 40 : 520);
  };
  if (noMotion()) { switchNow(); return; }
  stepT = setTimeout(switchNow, 360);
}
function enterUnoffDetail(idx, instant, delayMs, flyMs, fromBack) {
  clearTimeout(stepT); clearUnoffSim(); watchModal(false); watchSync(false); clearWRing(); showWait("");
  if (idx < 0) {
    /* Tắt vòng & thẻ êm trước khi trả lại vùng chính thức để #ecRing không nhảy đột ngột khi #unoff dịch xuống */
    cardShow(false); ringShow(false, false);
    const goBackIntro = () => {
      if (typeof S !== "undefined" && S.pickOpen) { S.pickOpen = false; try { render(); } catch { } }
      restoreOfficialReturn();
      enterUnoffIntro(true, 60);
    };
    if (noMotion()) { goBackIntro(); return; }
    phase = "unoffBackPrep"; el = null;
    stepT = setTimeout(() => { if (phase === "unoffBackPrep") goBackIntro(); }, 250);
    return;
  }
  if (typeof isUnofficial === "function" && typeof S !== "undefined" && !isUnofficial(S.region)) openUnoffView();
  if (idx === 0) {
    /* Khi bấm Quay lại từ 6.3 -> 6.2: mở thẳng bảng Danh mục và lướt vòng êm lên thay vì bắt chờ lại hoạt ảnh chuột 1.6s */
    if (fromBack) {
      if (typeof S !== "undefined" && !S.pickOpen) {
        S.pickOpen = true;
        try { if (typeof render === "function") render(); } catch { }
      }
      ensureUnoffRows();
      const picker = document.querySelector("#tabs .picker") || $("tabs");
      if (!picker || !vis(picker)) { enterUnoffDetail(1, true); return; }
      phase = "unoffDetail"; subIdx = 0; el = picker; mainPaused = false;
      const t = L();
      landCard({
        step: t.of.replace("{a}", 6).replace("{b}", TOTAL_STEPS) + " · 2/6",
        h: t.un2H, d: t.un2D, chip: "",
        dots: { idx: 1, total: 6 },
        prev: true, actAttr: "data-tnext", actLabel: t.next,
      }, false, false, 60, 340);
      return;
    }
    /* Bước 6.2: Vào màn Không Chính Thức với Danh mục đang đóng -> khoanh vào nút Danh mục -> rê chuột bấm mở bảng -> mở rộng vòng khoanh & hiện thẻ */
    if (typeof S !== "undefined" && S.pickOpen) {
      S.pickOpen = false;
      try { if (typeof render === "function") render(); } catch { }
    }
    ensureUnoffRows();
    const trig = document.querySelector("#tabs .ptrig") || document.querySelector("#tabs .picker") || $("tabs");
    if (!trig || !vis(trig)) { enterUnoffDetail(1, true); return; }
    const showCatCard = (useFly) => {
      if (phase !== "unoffOpenPop" && phase !== "unoffDetail") return;
      if (typeof S !== "undefined" && !S.pickOpen) {
        S.pickOpen = true;
        try { if (typeof render === "function") render(); } catch { }
      }
      ensureUnoffRows();
      const picker = document.querySelector("#tabs .picker") || $("tabs");
      if (!picker || !vis(picker)) { enterUnoffDetail(1, true); return; }
      phase = "unoffDetail"; subIdx = 0; el = picker; mainPaused = false;
      const t = L();
      landCard({
        step: t.of.replace("{a}", 6).replace("{b}", TOTAL_STEPS) + " · 2/6",
        h: t.un2H, d: t.un2D, chip: "",
        dots: { idx: 1, total: 6 },
        prev: true, actAttr: "data-tnext", actLabel: t.next,
      }, !useFly, false, 80, useFly ? 320 : 0);
    };
    if (noMotion()) { phase = "unoffDetail"; showCatCard(false); return; }
    phase = "unoffOpenPop"; subIdx = 0; el = trig; mainPaused = false;
    geo = null; cardShow(false); ringShow(true, false); fly(0);
    const t1 = setTimeout(() => {
      if (phase !== "unoffOpenPop") return;
      const tr = document.querySelector("#tabs .ptrig") || trig;
      const pt = centerOf(tr);
      moveCursor(pt.x + 110, pt.y + 74, true);
      const t2 = setTimeout(() => { if (phase === "unoffOpenPop") moveCursor(pt.x, pt.y, false); }, 70);
      const t3 = setTimeout(() => {
        if (phase !== "unoffOpenPop") return;
        pulseClick(tr);
        const t4 = setTimeout(() => {
          if (phase !== "unoffOpenPop") return;
          const cur = $("ecCursor"); if (cur) cur.classList.remove("vis");
          showCatCard(true);
        }, 260);
        unoffSimTimers.push(t4);
      }, 1020);
      unoffSimTimers.push(t2, t3);
    }, 340);
    unoffSimTimers.push(t1);
    return;
  }
  if (idx === 1) {
    /* Đóng bảng Danh mục (.ppop) trước, đợi 1 nhịp gọn rồi mới khoanh vào danh sách file bên dưới */
    if (typeof S !== "undefined" && S.pickOpen) {
      cardShow(false); ringShow(false, false);
      S.pickOpen = false;
      try { if (typeof render === "function") render(); } catch { }
      ensureUnoffRows();
      phase = "unoffClosePop"; el = null;
      stepT = setTimeout(() => {
        if (phase === "unoffClosePop") enterUnoffDetail(1, true, 80);
      }, noMotion() ? 20 : 280);
      return;
    }
    ensureUnoffRows();
    const row = document.querySelector("#list .row");
    if (!row || row.getBoundingClientRect().height <= 2) { enterUnoffSim("zip"); return; }
    phase = "unoffDetail"; subIdx = 1; el = row; mainPaused = false;
    const t = L();
    landCard({
      step: t.of.replace("{a}", 6).replace("{b}", TOTAL_STEPS) + " · 3/6",
      h: t.un3H, d: t.un3D, chip: "",
      dots: { idx: 2, total: 6 },
      prev: true, actAttr: "data-tnext", actLabel: t.next,
    }, instant, false, delayMs, flyMs);
    return;
  }
  enterUnoffSim("zip");
}
function enterUnoffSim(stage) {
  clearTimeout(stepT); clearUnoffSimTimers(); clearWRing(); showWait("");
  const oldPop = $("ecSimPop");
  if (oldPop) fade(oldPop, false, 200);
  const oldCur = $("ecCursor");
  if (oldCur) oldCur.classList.remove("vis", "down", "drag");
  if (typeof S !== "undefined" && S.pickOpen) { S.pickOpen = false; try { render(); } catch { } }
  ensureUnoffRows();
  phase = "unoffSim"; unoffSimStage = stage; mainPaused = false;
  const t = L();
  const ui = (typeof UI !== "undefined" && UI[LANG()]) || (typeof UI !== "undefined" && UI.vi) || { dropAuto: "Thả file .zip vào đây", dropHint: "", rename: "Đổi tên", move: "Chuyển mục", moved: "Đã chuyển", save: "Lưu" };

  if (stage === "zip") {
    /* Bước 6.4: Hiện thẻ giải thích kéo thả .zip trước -> chờ người dùng bấm Hiểu rồi mới chạy mô phỏng */
    document.querySelectorAll('#list .row[data-unsim="1"]').forEach(n => n.remove());
    el = null; ringShow(false, false);
    dockCard({
      step: t.of.replace("{a}", 6).replace("{b}", TOTAL_STEPS) + " · 4/6",
      h: t.unZipH, d: t.unZipD, chip: "",
      dots: { idx: 3, total: 6 },
      prev: true, actAttr: "data-unsimrun", actLabel: t.got,
    });
    return;
  }

  if (stage === "rename") {
    /* Bước 6.5: Khoanh vào dòng "Rương" & nút Đổi tên (✎) -> chờ người dùng bấm Hiểu rồi mới mô phỏng đổi tên */
    fade($("ecUniPop"), false, 220);
    const dz = $("dz"); if (dz && !dz.hidden) { dz.classList.remove("closing"); dz.hidden = true; }
    const row = ensureUnoffSimRow(t.unRenOrig);
    if (!row) { enterUnoffSim("move"); return; }
    const renBtn = row.querySelector('[data-simren="1"]');
    el = row;
    landCard({
      step: t.of.replace("{a}", 6).replace("{b}", TOTAL_STEPS) + " · 5/6",
      h: t.unRenH, d: t.unRenD, chip: "",
      dots: { idx: 4, total: 6 },
      prev: true, actAttr: "data-unsimrun", actLabel: t.got,
    }, true, false, 80);
    if (renBtn) setWRing(renBtn);
    return;
  }

  if (stage === "move") {
    /* Bước 6.6: Khoanh vào dòng "Mondstadt - Rương" & nút Chuyển mục (→) -> chờ bấm Hiểu rồi mới mô phỏng chuyển sang Mondstadt */
    const row = ensureUnoffSimRow(t.unRenNew);
    if (!row) { enterThemeFromUnoff(); return; }
    const mvBtn = row.querySelector('[data-simmv="1"]');
    el = row;
    landCard({
      step: t.of.replace("{a}", 6).replace("{b}", TOTAL_STEPS) + " · 6/6",
      h: t.unMvH, d: t.unMvD, chip: "",
      dots: { idx: 5, total: 6 },
      prev: true, actAttr: "data-unsimrun", actLabel: t.got,
    }, true, false, 80);
    if (mvBtn) setWRing(mvBtn);
  }
}
function runUnoffSim() {
  if (phase !== "unoffSim" || unoffSimRunning) return;
  unoffSimRunning = true;
  const stage = unoffSimStage, t = L();
  const ui = (typeof UI !== "undefined" && UI[LANG()]) || (typeof UI !== "undefined" && UI.vi) || { dropAuto: "Thả file .zip vào đây", dropHint: "", rename: "Đổi tên", move: "Chuyển mục", moved: "Đã chuyển", save: "Lưu" };
  cardShow(false);

  if (stage === "zip") {
    if (noMotion()) { ensureUnoffSimRow(t.unRenOrig); enterUnoffSim("rename"); return; }
    const zipBase = t.unZipBase || t.unRenOrig, zipName = zipBase + ".zip";
    unoffSimAt(220, () => showDownloadsPop(zipName, zipBase, "18 KB"));
    unoffSimAt(950, () => {
      const zipRow = document.querySelector('#ecUniPop [data-dlzip="1"]');
      const pt = centerOf(zipRow);
      moveCursor(pt.x + 110, pt.y - 70, true);
      unoffSimAt(70, () => moveCursor(pt.x - 36, pt.y, false));
    });
    unoffSimAt(2020, () => {
      const cur = ensureCursor(), gh = $("ecDragGhost");
      cur.classList.add("down", "drag");
      if (gh) { gh.innerHTML = EX_ZIP_SVG + "<span>" + esc2(zipName) + "</span><em>.zip</em>"; gh.classList.add("vis"); }
      const dz = $("dz");
      if (dz) {
        dz.innerHTML = esc2(ui.dropAuto) + "<small>" + esc2(zipName) + "</small><small>" + esc2(ui.dropHint || "") + "</small>";
        if (typeof ecOpen === "function") ecOpen(dz); else dz.hidden = false;
      }
      const listEl = $("list"), lr = listEl ? listEl.getBoundingClientRect() : null;
      const tx = lr ? lr.left + lr.width * 0.48 : innerWidth * 0.56;
      const ty = lr ? Math.min(innerHeight * 0.62, lr.top + 110) : innerHeight * 0.52;
      unoffSimAt(200, () => moveCursor(tx, ty, false));
    });
    unoffSimAt(3550, () => {
      const cur = $("ecCursor"), gh = $("ecDragGhost"), dz = $("dz");
      if (gh) gh.classList.remove("vis");
      if (cur) { cur.classList.remove("down", "drag"); cur.classList.add("rip"); }
      if (dz && !dz.hidden) { if (typeof ecClose === "function") ecClose(dz); else dz.hidden = true; }
      fade($("ecUniPop"), false, 280);
      unoffSimAt(240, () => { if (cur) cur.classList.remove("vis"); });
      /* Thả Rương Mondstadt.zip vào nhưng file bung ra bên trong chỉ mang tên chung chung "Rương" */
      const row = ensureUnoffSimRow(t.unRenOrig);
      if (row) {
        row.classList.add("ec-sim-flash");
        unoffSimAt(950, () => {
          row.classList.remove("ec-sim-flash");
          enterUnoffSim("rename");
        });
      } else {
        unoffSimAt(600, () => enterUnoffSim("rename"));
      }
    });
    return;
  }

  if (stage === "rename") {
    const row = ensureUnoffSimRow(t.unRenOrig);
    if (!row) { enterUnoffSim("move"); return; }
    const renBtn = row.querySelector('[data-simren="1"]');
    if (noMotion()) {
      const nm = row.querySelector('[data-simname="1"]');
      if (nm) nm.textContent = t.unRenNew;
      enterUnoffSim("move");
      return;
    }
    unoffSimAt(220, () => {
      const pt = centerOf(renBtn || row);
      moveCursor(pt.x - 80, pt.y + 68, true);
      unoffSimAt(70, () => moveCursor(pt.x, pt.y, false));
    });
    unoffSimAt(1260, () => {
      pulseClick(renBtn);
      const pop = simPopBox();
      pop.innerHTML =
        '<div class="ecsp-hd">' + esc2(ui.rename || "Đổi tên") + '</div>'
        + '<div class="ecsp-inp"><span id="ecSpTxt">' + esc2(t.unRenOrig) + '</span><i></i></div>'
        + '<div class="ecsp-ft"><span id="ecSpSave">' + esc2(ui.save || "Lưu") + '</span></div>';
      if (pop.hidden) { pop.hidden = false; void pop.offsetWidth; }
      placeSimPop(pop, renBtn || row);
      fade(pop, true, 240);
      const cur = $("ecCursor"); if (cur) cur.classList.remove("vis");
      const targetTxt = t.unRenNew;
      unoffSimAt(460, () => {
        const spTxt = $("ecSpTxt");
        if (!spTxt) return;
        spTxt.textContent = "";
        const chars = [...targetTxt];
        chars.forEach((ch, i) => {
          unoffSimAt(40 * (i + 1), () => { if (spTxt) spTxt.textContent += ch; });
        });
        const doneMs = 40 * chars.length + 320;
        unoffSimAt(doneMs, () => {
          const sv = $("ecSpSave"); if (sv) sv.classList.add("press");
          unoffSimAt(220, () => {
            fade(pop, false, 240);
            const nm = row.querySelector('[data-simname="1"]');
            if (nm) nm.textContent = targetTxt;
            row.classList.add("ec-sim-flash");
            unoffSimAt(900, () => {
              row.classList.remove("ec-sim-flash");
              enterUnoffSim("move");
            });
          });
        });
      });
    });
    return;
  }

  if (stage === "move") {
    const row = ensureUnoffSimRow(t.unRenNew);
    if (!row) { enterThemeFromUnoff(); return; }
    const mvBtn = row.querySelector('[data-simmv="1"]');
    if (noMotion()) { enterThemeFromUnoff(); return; }
    const regPick = ["Mondstadt", "Liyue", "Inazuma", "Sumeru"].map(id => ({
      id, label: typeof regionName === "function" ? regionName(id) : id
    }));
    const destObj = regPick[0];
    unoffSimAt(220, () => {
      const pt = centerOf(mvBtn || row);
      moveCursor(pt.x - 80, pt.y + 68, true);
      unoffSimAt(70, () => moveCursor(pt.x, pt.y, false));
    });
    unoffSimAt(1260, () => {
      pulseClick(mvBtn);
      const pop = simPopBox();
      pop.innerHTML =
        '<div class="ecsp-hd">' + esc2(ui.move || "Chuyển mục") + '</div>'
        + '<div class="ecsp-grid">'
        + regPick.map(r => '<div class="ecsp-opt" data-simdest="' + r.id + '">' + esc2(r.label) + '</div>').join("")
        + '</div>';
      if (pop.hidden) { pop.hidden = false; void pop.offsetWidth; }
      placeSimPop(pop, mvBtn || row);
      fade(pop, true, 240);
      unoffSimAt(420, () => {
        const destEl = pop.querySelector('[data-simdest="Mondstadt"]');
        const pt2 = centerOf(destEl);
        moveCursor(pt2.x, pt2.y, false);
        unoffSimAt(920, () => {
          if (destEl) destEl.classList.add("hl");
          unoffSimAt(420, () => {
            pulseClick(destEl);
            if (destEl) destEl.classList.add("press");
            unoffSimAt(240, () => {
              fade(pop, false, 240);
              const cur = $("ecCursor"); if (cur) cur.classList.remove("vis");
              clearWRing();
              row.classList.add("ec-sim-out");
              try {
                if (typeof toast === "function") {
                  toast((ui.moved || "Đã chuyển") + " → " + destObj.label + ": " + t.unRenNew, false, "ok");
                  const tt = $("toast"); if (tt) tt.classList.add("ecTourToast");
                }
              } catch { }
              unoffSimAt(1350, () => {
                unoffSimRunning = false;
                enterThemeFromUnoff();
              });
            });
          });
        });
      });
    });
  }
}
function enterThemeFromUnoff() {
  clearTimeout(stepT); clearUnoffSim(); clearWRing(); showWait("");
  cardShow(false); ringShow(false, false);
  if (typeof S !== "undefined" && S.pickOpen) S.pickOpen = false;
  const tt = $("toast");
  if (tt && !tt.classList.contains("err")) { clearTimeout(tt._t); tt.hidden = true; tt.classList.remove("out", "ecTourToast"); }
  /* Nạp trước ảnh nền mẫu để Bước 7.2 / 7.3 hiện ngay không nhấp nháy */
  try { const im = new Image(); im.src = DEMO_WP; } catch { }
  phase = "themePrep"; el = null;
  /* Mở lại mục chính thức trước -> chuyển sang vùng chính thức -> đợi 1 nhịp rồi mới khoanh vào nút cây cọ giao diện */
  setOfficialCollapsed(false, "themePrep", () => {
    restoreOfficialReturn();
    if (!document.querySelector("#list .row")) ensureStep4Content();
    stepT = setTimeout(() => {
      if (phase !== "themePrep") return;
      enterThemeIntro(true, 110);
    }, noMotion() ? 20 : 280);
  });
}

/* ---------- Bước 7: Nút Giao diện (#themeBtn) + Trình diễn mượt 4 mẫu tự phối & ảnh nền mẫu ---------- */
const COOKED_THEMES = [
  { id: 0, k: "th0", kd: "th0d", c1: "#9ea4b8", c2: "#11131b", patch: null },
  { id: 1, k: "th1", kd: "th1d", c1: "#ffb15c", c2: "#11131b", grid: 1, patch: { xo: 0, mode: "dark", rc: 0, c: "#ffb15c", bg: "tim", r: 22, vw: "grid", dn: "cozy", sp: "l", aurora: 1, ca2: 35 } },
  { id: 2, k: "th2", kd: "th2d", c1: "#e0803c", c2: "#faf6ef", lt: 1, patch: { xo: 0, mode: "light", lt: "cream", rc: 0, c: "#e0803c", r: 12, vw: "list", dn: "compact", sp: "l", aurora: 0, ca2: 60 } },
  { id: 3, k: "th3", kd: "th3d", c1: "#4f7cff", c2: "#f4f5f7", lt: 1, grid: 1, right: 1, sharp: 1, patch: { xo: 0, mode: "light", lt: "paper", rc: 0, c: "#4f7cff", r: 6, vw: "grid", dn: "compact", sp: "r", sw: 220, hf: 1, gr: 0, aurora: 0, ca2: 75 } },
  { id: 4, k: "th4", kd: "th4d", c1: "#22d3ee", c2: "#060606", xo: 1, patch: { xo: 1, xc: "#22d3ee", r: 12, vw: "list", dn: "compact", sp: "l" } },
];
function thBar() {
  let b = $("ecThBar");
  if (!b) {
    b = document.createElement("div");
    b.className = "ecThBar"; b.id = "ecThBar"; b.setAttribute("role", "dialog"); b.hidden = true;
    document.body.appendChild(b);
  }
  return b;
}
function runThemeTransition(fn, onDone) {
  const reduced = (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) || (themeSnap && themeSnap.motion === 0);
  if (!document.startViewTransition || reduced) { fn(); onDone && onDone(); return; }
  const R = document.documentElement;
  if (activeVt && activeVt.skipTransition) { try { activeVt.skipTransition(); } catch { } activeVt = null; }
  R.classList.add("th-vt");
  R._tv = (R._tv || 0) + 1;
  let vt;
  try { vt = document.startViewTransition(fn); activeVt = vt; }
  catch { R._tv--; if (R._tv <= 0) { R._tv = 0; R.classList.remove("th-vt"); } fn(); onDone && onDone(); return; }
  vt.finished.finally(() => {
    if (activeVt === vt) activeVt = null;
    R._tv--;
    if (R._tv <= 0) { R._tv = 0; R.classList.remove("th-vt"); }
    onDone && onDone();
  });
}
function swapThBar(renderFn, delayEmpty) {
  clearTimeout(thBarSwapT); thBarSwapT = 0;
  const b = thBar();
  if (noMotion()) { renderFn(); fade(b, true, 0); return; }
  if (!b.hidden && b.classList.contains("vis")) {
    fade(b, false, 240);
    thBarSwapT = setTimeout(() => {
      thBarSwapT = 0;
      if (phase !== "themeWp" && phase !== "themeShow") return;
      renderFn();
      fade(b, true, 340);
    }, 240);
    return;
  }
  const wait = delayEmpty || 0;
  if (wait > 0) {
    thBarSwapT = setTimeout(() => {
      thBarSwapT = 0;
      if (phase !== "themeWp" && phase !== "themeShow") return;
      renderFn();
      fade(b, true, 340);
    }, wait);
    return;
  }
  renderFn();
  fade(b, true, 340);
}
function applyCookedTheme(idx, useVt = true) {
  themeIdx = Math.max(0, Math.min(COOKED_THEMES.length - 1, Number(idx) || 0));
  const item = COOKED_THEMES[themeIdx];
  const doApply = () => {
    if (window.ecTheme) {
      if (!item.patch) window.ecTheme.restore(themeSnap);
      else {
        window.ecTheme.preview({ ...(themeSnap || {}), ...item.patch });
        if (item.lt || item.xo) window.ecTheme.previewBg("");
        else window.ecTheme.previewBg(DEMO_WP, false);
      }
    }
    const b = $("ecThBar");
    if (b && b.dataset.mode === "show" && !b.hidden) updateThBarInPlace();
    else renderThBar();
  };
  if (useVt) runThemeTransition(doApply);
  else doApply();
}
function paintWpBar() {
  const b = thBar(), t = L();
  b.dataset.mode = "wp";
  b.classList.add("wp");
  const togLbl = wpDemoOn ? t.thWpHide : t.thWpShow;
  const tagLbl = wpDemoOn ? t.thWpOn : t.thWpOff;
  b.innerHTML =
    '<div class="ecth-top"><div class="ecth-head"><span class="ecth-st">7/' + TOTAL_STEPS + ' · 2/3</span><h3>' + esc2(t.thWpH) + '</h3></div>'
    + '<button type="button" class="tcsk" data-tskip>' + esc2(t.skip) + '</button></div>'
    + '<div class="ecwp-body">'
    + '<div class="ecwp-thumb' + (wpDemoOn ? " on" : "") + '"><img src="' + DEMO_WP + '" alt=""><span>' + esc2(tagLbl) + '</span></div>'
    + '<div class="ecwp-copy"><p>' + T(t.thWpD) + '</p><span class="ecth-note">' + esc2(t.thWpNote) + '</span></div>'
    + '</div>'
    + '<div class="ecth-act"><button type="button" class="btn ecwp-tog' + (wpDemoOn ? " on" : "") + '" data-thwptog>' + esc2(togLbl) + '</button>'
    + '<div class="ecth-btns"><button type="button" class="btn" data-tprev>' + esc2(t.prev) + '</button>'
    + '<button type="button" class="btn pri" data-thshow>' + esc2(t.thGo) + '</button></div></div>';
}
function renderWpBar() {
  paintWpBar();
  fade(thBar(), true, 340);
}
function setWpDemo(on, withFade) {
  wpDemoOn = !!on;
  const run = () => {
    if (window.ecTheme) {
      if (wpDemoOn) {
        window.ecTheme.preview({ ...(themeSnap || {}), xo: 0, mode: "dark", blur: 6, dim: 66, ca2: 40 });
        window.ecTheme.previewBg(DEMO_WP, false);
      } else {
        window.ecTheme.preview({ ...(themeSnap || {}), xo: 0, mode: "dark" });
        window.ecTheme.previewBg("");
      }
    }
    const b = $("ecThBar");
    if (b && b.dataset.mode === "wp") paintWpBar();
  };
  if (withFade) runThemeTransition(run);
  else run();
}
function enterThemeWp(fromShow) {
  clearTimeout(stepT); clearTimeout(thBarSwapT); rafOff(); onLand = null; cardHold = 0; showWait("");
  if (!themeSnap && window.ecTheme) themeSnap = window.ecTheme.get();
  phase = "themeWp"; el = null; mainPaused = false;
  ringShow(false, false); cardShow(false);
  if (noMotion()) { setWpDemo(true, false); renderWpBar(); return; }
  if (fromShow) {
    /* Quay lại từ 7.3 -> 7.2: đổi dock êm và crossfade mượt về mẫu ảnh nền */
    wpDemoOn = true;
    swapThBar(() => {
      paintWpBar();
      setWpDemo(true, true);
    }, 120);
    return;
  }
  /* Giữ nguyên giao diện hiện tại của người dùng lúc dock mới nổi lên (không ép tối đột ngột nếu đang ở Light mode), sau đó mới fade ảnh nền mẫu vào */
  wpDemoOn = false;
  swapThBar(paintWpBar, 240);
  stepT = setTimeout(() => { if (phase === "themeWp") setWpDemo(true, true); }, 780);
}
function updateThBarInPlace() {
  const b = $("ecThBar"); if (!b) return;
  const t = L(), item = COOKED_THEMES[themeIdx] || COOKED_THEMES[0];
  const sub = b.querySelector(".ecth-sub");
  if (sub) sub.textContent = t[item.kd];
  b.querySelectorAll(".ecth-tile").forEach((btn, i) => btn.classList.toggle("on", i === themeIdx));
  const btns = b.querySelector(".ecth-btns");
  if (btns) {
    btns.innerHTML = '<button type="button" class="btn" data-tprev>' + esc2(t.prev) + '</button>'
      + (themeIdx > 0
        ? '<button type="button" class="btn" data-thkeep>' + esc2(t.thKeep) + '</button><button type="button" class="btn pri" data-thnext>' + esc2(t.thRevert) + '</button>'
        : '<button type="button" class="btn pri" data-thnext>' + esc2(t.next) + '</button>');
  }
}
function paintThBar() {
  const b = thBar(), t = L(), item = COOKED_THEMES[themeIdx] || COOKED_THEMES[0];
  b.dataset.mode = "show";
  b.classList.remove("wp");
  const origC = (themeSnap && themeSnap.c) || "#ff8fbf";
  const origLt = !!(themeSnap && themeSnap.mode === "light");
  const tiles = COOKED_THEMES.map((x, i) => {
    const c1 = i === 0 ? origC : x.c1;
    const bg = i === 0 ? (origLt ? "#f5f6fa" : "#11131b") : x.c2;
    const isLt = i === 0 ? origLt : !!x.lt;
    const isGrid = i === 0 ? !!(themeSnap && themeSnap.vw === "grid") : !!x.grid;
    const isRight = i === 0 ? !!(themeSnap && themeSnap.sp === "r") : !!x.right;
    const isXo = i === 0 ? !!(themeSnap && themeSnap.xo) : !!x.xo;
    const mcls = "ecth-mini" + (isLt ? " lt" : "") + (isRight ? " right" : "") + (isXo ? " xo" : "") + (x.sharp ? " sharp" : "");
    return '<button type="button" class="ecth-tile' + (i === themeIdx ? " on" : "") + '" data-thpick="' + i + '">'
      + '<span class="' + mcls + '" style="--mc:' + esc2(c1) + ';--mbg:' + esc2(bg) + ';--mfg:' + (isLt ? "#141722" : "#ffffff") + '" aria-hidden="true">'
      + '<span class="ecth-ms"></span><span class="ecth-mm' + (isGrid ? " grid" : "") + '"><i></i><i></i></span></span>'
      + '<span class="ecth-lbl">' + esc2(t[x.k]) + '</span></button>';
  }).join("");
  const acts = '<button type="button" class="btn" data-tprev>' + esc2(t.prev) + '</button>'
    + (themeIdx > 0
      ? '<button type="button" class="btn" data-thkeep>' + esc2(t.thKeep) + '</button><button type="button" class="btn pri" data-thnext>' + esc2(t.thRevert) + '</button>'
      : '<button type="button" class="btn pri" data-thnext>' + esc2(t.next) + '</button>');
  b.innerHTML =
    '<div class="ecth-top"><div class="ecth-head"><span class="ecth-st">7/' + TOTAL_STEPS + ' · 3/3</span><h3>' + esc2(t.thBarH) + '</h3><span class="ecth-dot">·</span><span class="ecth-sub">' + esc2(t[item.kd]) + '</span></div>'
    + '<button type="button" class="tcsk" data-tskip>' + esc2(t.skip) + '</button></div>'
    + '<div class="ecth-list">' + tiles + '</div>'
    + '<div class="ecth-act"><span class="ecth-note">' + esc2(t.thBarNote) + '</span><div class="ecth-btns">' + acts + '</div></div>';
}
function renderThBar() {
  paintThBar();
  fade(thBar(), true, 340);
}
function enterThemeIntro(instant, delayMs, flyMs) {
  clearTimeout(stepT); clearTimeout(thBarSwapT); watchModal(false); watchSync(false); clearWRing(); showWait("");
  const b = $("ecThBar"), barWasVis = !!(b && !b.hidden && b.classList.contains("vis"));
  const needRestore = !!(barWasVis && themeSnap && (wpDemoOn || phase === "themeShow"));
  const tb = $("themeBtn");
  if (!tb || !vis(tb)) { enterSupportEnd(false); return; }
  const restoreNow = () => {
    if (!themeSnap && window.ecTheme) themeSnap = window.ecTheme.get();
    else if (themeSnap && window.ecTheme) window.ecTheme.restore(themeSnap);
  };
  wpDemoOn = false;
  const openIntro = () => {
    if (phase !== "themePrep" && phase !== "themeIntro") return;
    const tb2 = $("themeBtn");
    if (!tb2 || !vis(tb2)) { enterSupportEnd(false); return; }
    phase = "themeIntro"; el = tb2; mainPaused = false;
    const t = L();
    landCard({
      step: t.of.replace("{a}", 7).replace("{b}", TOTAL_STEPS) + " · 1/3",
      h: t.th1H, d: t.th1D, chip: "",
      dots: { idx: 0, total: 3 },
      prev: vis($("unoff")),
      actAttr: "data-thwp", actLabel: t.next,
    }, instant, false, delayMs || 100, flyMs);
  };
  if (barWasVis && !noMotion()) {
    /* Hạ ẩn #ecThBar hoàn toàn TRƯỚC khi trả giao diện bằng ViewTransition để không bị bóng mờ dock hay giật vòng khoanh */
    fade(b, false, 220);
    phase = "themePrep"; el = null;
    stepT = setTimeout(() => {
      if (phase !== "themePrep") return;
      if (b) b.hidden = true;
      if (needRestore) runThemeTransition(restoreNow, () => { if (phase === "themePrep") openIntro(); });
      else { restoreNow(); openIntro(); }
    }, 240);
    return;
  }
  if (b) fade(b, false, 0);
  restoreNow();
  phase = "themeIntro";
  openIntro();
}
function enterThemeShow() {
  clearTimeout(stepT); clearTimeout(thBarSwapT); rafOff(); onLand = null; cardHold = 0; showWait("");
  if (!themeSnap && window.ecTheme) themeSnap = window.ecTheme.get();
  phase = "themeShow"; el = null; mainPaused = false;
  ringShow(false, false); cardShow(false);
  swapThBar(() => {
    themeIdx = 1;
    paintThBar();
    const item = COOKED_THEMES[1];
    runThemeTransition(() => {
      if (window.ecTheme && item.patch) {
        window.ecTheme.preview({ ...(themeSnap || {}), ...item.patch });
        window.ecTheme.previewBg(DEMO_WP, false);
      }
    });
  }, 220);
}

/* ---------- Bước 8: Kết thúc - chỉ vào Discord & Website (FAQ) để hỗ trợ khi lỗi hoặc thắc mắc ---------- */
function enterSupportEnd(keepChosen) {
  clearTimeout(stepT); clearTimeout(thBarSwapT); rafOff(); onLand = null; cardHold = 0; clearWRing(); showWait("");
  const b = $("ecThBar"), barWasVis = !!(b && !b.hidden && b.classList.contains("vis"));
  const snap = keepChosen ? null : themeSnap;
  if (keepChosen) {
    if (window.ecTheme) window.ecTheme.commit();
    themeSnap = null;
  } else {
    themeSnap = null;
  }
  phase = "supportPrep"; el = null; mainPaused = false;
  ringShow(false, false); cardShow(false);
  const showSup = () => {
    if (phase !== "supportPrep" && phase !== "supportEnd") return;
    const target = document.querySelector("header .btlinks") || document.querySelector("header .dc");
    if (!target || !vis(target)) { finish(); return; }
    phase = "supportEnd"; el = target;
    const t = L();
    landCard({
      step: t.of.replace("{a}", 8).replace("{b}", TOTAL_STEPS),
      h: t.supH, d: t.supD, chip: "",
      dots: { idx: 7, total: TOTAL_STEPS },
      prev: false, actAttr: "data-tfinish", actLabel: t.done,
    }, true, "pill", 110);
  };
  if (noMotion()) {
    if (b) fade(b, false, 0);
    if (snap && window.ecTheme) window.ecTheme.restore(snap);
    showSup();
    return;
  }
  if (barWasVis) {
    /* Hạ ẩn #ecThBar xong hẳn rồi mới trả giao diện và khoanh cụm hỗ trợ -> không còn bóng mờ dock trong ViewTransition */
    fade(b, false, 220);
    stepT = setTimeout(() => {
      if (phase !== "supportPrep") return;
      if (b) b.hidden = true;
      if (snap && window.ecTheme) runThemeTransition(() => window.ecTheme.restore(snap), () => { if (phase === "supportPrep") showSup(); });
      else showSup();
    }, 240);
    return;
  }
  if (snap && window.ecTheme) runThemeTransition(() => window.ecTheme.restore(snap), () => { if (phase === "supportPrep") showSup(); });
  else stepT = setTimeout(showSup, 260);
}

/* ---------- Phần mở rộng riêng cho bản Tiếng Việt: hướng dẫn bật chế độ Collab (bấm 10 lần vào Snezhnaya) ---------- */
function startCollabGuide() {
  stop(false);
  unoffReturn = null; unoffWasCollapsed = null;
  collabTaps = 0; collabTapAt = 0; collabAutoRunning = false; clearTimeout(collabTapT); collabTapT = 0;
  rafOff(); geo = null; cgeo = null; A = null; B = null; cardHold = 0; onLand = null;
  clkTour = 1; syncClock();
  watchOverlays(true);
  clearInterval(timer); timer = setInterval(tick, 180);
  phase = "collabPrep"; el = null; mainPaused = false;
  const goSnezh = () => {
    if (phase !== "collabPrep") return;
    if (typeof S !== "undefined" && S.collab) { enterCollabDone(); return; }
    const sn = document.querySelector('#regs .reg[data-r="Snezhnaya"]');
    if (!sn) { stop(false); return; }
    try { sn.scrollIntoView({ block: "center", behavior: "auto" }); } catch { }
    if (!vis(sn)) { stop(false); return; }
    phase = "collabSnezh"; el = sn;
    const t = L();
    landCard({
      step: t.colStep1,
      h: t.col1H, d: t.col1D, chip: "Snezhnaya · 0/10",
      prev: false,
      leftAttr: "data-tcollabend", leftLabel: t.col1Later,
      actAttr: "data-tcollabgo", actLabel: t.col1Auto,
    }, true, false, 100);
  };
  const openStep = () => {
    if (phase !== "collabPrep") return;
    const rt = $("regTitle");
    const collapsed = rt && (typeof S !== "undefined" ? !!S.regsCollapsed : rt.classList.contains("collapsed"));
    if (collapsed) { setOfficialCollapsed(false, "collabPrep", goSnezh); return; }
    goSnezh();
  };
  const w = $("ecWelcome");
  if (w && !w.hidden) {
    closeWelcome();
    stepT = setTimeout(openStep, noMotion() ? 20 : 350);
  } else {
    openStep();
  }
}
function runCollabAutoTaps() {
  if (phase !== "collabSnezh" || collabAutoRunning) return;
  const sn = document.querySelector('#regs .reg[data-r="Snezhnaya"]');
  if (!sn || !vis(sn)) { stop(false); return; }
  collabAutoRunning = true;
  cardShow(false);
  ringShow(true, "wait");
  if (noMotion()) {
    for (let k = 0; k < 12; k++) {
      if (isCollabPending()) break;
      sn.click();
    }
    if (phase === "collabSnezh" && isCollabPending()) enterCollabIntroWait();
    return;
  }
  const pt = centerOf(sn);
  moveCursor(pt.x + 120, pt.y + 52, true);
  let i = 0;
  const doTap = () => {
    if (phase !== "collabSnezh") { const cur = $("ecCursor"); if (cur) cur.classList.remove("vis"); return; }
    if (isCollabPending()) { enterCollabIntroWait(); return; }
    const btn = document.querySelector('#regs .reg[data-r="Snezhnaya"]') || sn;
    const p2 = centerOf(btn);
    moveCursor(p2.x, p2.y, false);
    pulseClick(btn);
    btn.click();
    i++;
    if (phase !== "collabSnezh") return;
    if (isCollabPending()) { enterCollabIntroWait(); return; }
    if (i < 12) collabTapT = setTimeout(doTap, 125);
    else { collabAutoRunning = false; const cur = $("ecCursor"); if (cur) cur.classList.remove("vis"); }
  };
  collabTapT = setTimeout(() => {
    if (phase !== "collabSnezh") return;
    const p2 = centerOf(sn);
    moveCursor(p2.x, p2.y, false);
    collabTapT = setTimeout(doTap, 560);
  }, 70);
}
function enterCollabIntroWait() {
  clearTimeout(collabTapT); collabTapT = 0; collabAutoRunning = false;
  const cur = $("ecCursor"); if (cur) cur.classList.remove("vis", "down", "drag");
  cardShow(false); ringShow(false, false); showWait("");
  phase = "collabIntroWait"; el = null;
}
function enterCollabDone() {
  clearTimeout(stepT); clearTimeout(collabTapT); collabTapT = 0; collabAutoRunning = false;
  const cur = $("ecCursor"); if (cur) cur.classList.remove("vis", "down", "drag");
  showWait("");
  const target = document.querySelector("#langs .wseg") || $("langs");
  if (!target || !vis(target)) { finishCollabGuide(); return; }
  phase = "collabDone"; el = target;
  const t = L();
  landCard({
    step: t.colStep2,
    h: t.col2H, d: t.col2D, chip: "",
    prev: false, actAttr: "data-tcollabend", actLabel: t.done,
  }, true, "pill", 120);
}
function finishCollabGuide() {
  if (phase === "finishing") return;
  const runAfter = () => setTimeout(() => { if (window.ecAutoSyncIfReady) window.ecAutoSyncIfReady(); }, 360);
  if (noMotion() || !live()) { stop(false); runAfter(); return; }
  phase = "finishing"; el = null;
  clearTimeout(stepT); stepT = 0; rafOff(); onLand = null; cardHold = 0;
  cardShow(false); ringShow(false, false); showWait("");
  stepT = setTimeout(() => {
    if (phase !== "finishing") return;
    stop(false);
    runAfter();
  }, 380);
}

function tick() {
  if (!live()) return;
  if (clkTour) syncClock();
  if (phase === "welcomeClosing") {
    const w = $("ecWelcome");
    if (!w || w.hidden) enterGearIntro(true, 100);
  } else if (phase === "gearIntro" || phase === "gearWait") {
    if (isSetupOpen()) { enterGearModal(); return; }
    fly(180, null, true);
  } else if (phase === "gearModal") {
    if (!isSetupOpen()) {
      watchModal(false); clearWRing(); showWait("");
      if (!isAnyModal()) enterSyncIntro(true, 100);
      else {
        phase = "gearClosing";
        /* Dựng sẵn vòng tối quanh #syncBtn dưới modal đang đóng -> hết chớp sáng */
        preStageRing($("syncBtn"), false);
      }
      return;
    }
    syncGearModal();
  } else if (phase === "gearClosing") {
    if (!isAnyModal()) enterSyncIntro(true, 100);
  } else if (phase === "syncIntro" || phase === "syncWait") {
    if (isSyncPresent()) { enterSyncLoad(); return; }
    fly(180, null, true);
  } else if (phase === "syncLoad") {
    if (!isSyncOpen()) { exitSyncToSide(); return; }
    if (!isSyncLoading()) { enterSyncDetailReady(); return; }
  } else if (phase === "syncScroll") {
    if (!isSyncOpen()) { exitSyncToSide(); return; }
    if (isSyncBusy()) { enterSyncDownloading(); return; }
  } else if (phase === "syncDetail") {
    if (!isSyncOpen()) { exitSyncToSide(); return; }
    if (isSyncBusy()) { enterSyncDownloading(); return; }
    if (el && el.isConnected && vis(el)) fly(180, null, true);
    else {
      /* Khi người dùng bấm chọn ngôn ngữ trong .sylg -> renderSync thay nút mới; chỉ bám lại nút mới, KHÔNG nạp lại thẻ chữ */
      const list = syncSubSteps(), nextEl = list[subIdx] && list[subIdx].node;
      if (nextEl && vis(nextEl) && card().classList.contains("vis")) {
        el = nextEl;
        fly(0, null, true);
      } else {
        enterSyncDetail(subIdx, true);
      }
    }
  } else if (phase === "syncFree") {
    if (!isSyncOpen()) { exitSyncToSide(); return; }
    if (isSyncBusy()) { enterSyncDownloading(); return; }
  } else if (phase === "syncDownloading") {
    if (!isSyncOpen()) { exitSyncToSide(); return; }
    if (isSyncBusy()) { dlSeenBusy = true; return; }
    if (dlSeenBusy) { enterSyncDoneClose(); return; }
  } else if (phase === "syncDoneClose") {
    if (!isSyncOpen()) { exitSyncToSide(); return; }
    if (isSyncBusy()) { enterSyncDownloading(); return; }
    const closeBtn = document.querySelector("#syncView .syx");
    if (closeBtn && !closeBtn.classList.contains("ec-wring")) setWRing(closeBtn);
  } else if (phase === "syncClosing") {
    if (!isSyncPresent()) enterSideAfterSync();
  } else if (phase === "collabIntroWait") {
    if (!document.getElementById("cintro") && !document.documentElement.dataset.cin) enterCollabDone();
  } else if (phase === "sideIntro" || phase === "unoffIntro" || phase === "unoffDetail" || phase === "unoffSim" || phase === "themeIntro" || phase === "supportEnd" || phase === "collabSnezh" || phase === "collabDone") {
    if (phase === "collabSnezh" && isCollabPending()) { enterCollabIntroWait(); return; }
    if (el && vis(el)) fly(180, null, true);
  } else if (phase === "mainDetail" || phase === "useIntro1" || phase === "useWait1" || phase === "useIntro2" || phase === "useWait2" || phase === "useDone") {
    const mEl = $("modal");
    const modalClosing = !!(mEl && !mEl.hidden && mEl.classList.contains("closing"));
    const busyNow = isAnyModal();
    /* Khi README đang fade-out (.closing): chỉ dựng crossfade 1 lần duy nhất -> tổng độ tối phẳng ~68%, hết nháy */
    if (mainPaused && modalClosing) {
      if (!closingStaged) {
        closingStaged = true;
        if (phase === "mainDetail" && rdOpened) preStageRing(pickUseBtn(""), false);
        else if (el && vis(el)) preStageRing(el, false);
      }
      return;
    }
    if (busyNow !== mainPaused) {
      mainPaused = busyNow;
      if (busyNow) { closingStaged = false; rafOff(); onLand = null; cardHold = 0; ringShow(false, false); cardShow(false); showWait(""); return; }
      closingStaged = false;
      if (phase === "mainDetail") {
        if (rdOpened) { rdOpened = false; enterMainDetail(subIdx + 1, true, 100); }
        else enterMainDetail(subIdx, true, 100);
      }
      else if (phase === "useIntro1") enterUseIntro1(true, 100);
      else if (phase === "useWait1") enterUseWait1();
      else if (phase === "useIntro2") enterUseIntro2(null, true, 100);
      else if (phase === "useWait2") enterUseWait2();
      else if (phase === "useDone") enterUseDone(usedSingle);
      return;
    }
    if (mainPaused) return;
    if (phase === "useDone") return;
    if (el && vis(el)) fly(180, null, true);
    else if (phase === "mainDetail") enterMainDetail(subIdx, true);
    else if (phase === "useIntro1") enterUseIntro1(true);
    else if (phase === "useWait1") enterUseWait1();
    else if (phase === "useIntro2") enterUseIntro2(null, true);
    else if (phase === "useWait2") enterUseWait2();
  }
}

function start() {
  const mo = $("modal"); hidModal = !!(mo && !mo.hidden); if (hidModal) mo.hidden = true;
  rafOff(); geo = null; cgeo = null; A = null; B = null; cardHold = 0; onLand = null;
  clkTour = 1; syncClock();
  watchOverlays(true);
  clearInterval(timer); timer = setInterval(tick, 200);
  const w = $("ecWelcome");
  if (w && !w.hidden) {
    phase = "welcomeClosing";
    preStageRing(isAntiTool() ? ($("toolBtn") || $("gear")) : $("gear"), false);
    return;
  }
  enterGearIntro(true);
}
function stop(restoreModal = true) {
  phase = ""; el = null; subIdx = 0; mainPaused = false; gearManual = false; gearWaitReady = false; dlSeenBusy = false;
  usedIdx1 = ""; usedSingle = false; rdOpened = false; closingStaged = false; syncReadyScheduled = false; uniPopState = null; aaStage = ""; aaMode = "single"; aaInfo = null;
  clearInterval(timer); timer = 0; clearTimeout(stepT); stepT = 0; clearTimeout(thBarSwapT); thBarSwapT = 0; clearTimeout(collabTapT); collabTapT = 0; collabTaps = 0; collabTapAt = 0; collabAutoRunning = false;
  clearSyncDemoTick(); clearDropDemo(); clearUnoffSim();
  if (activeVt && activeVt.skipTransition) { try { activeVt.skipTransition(); } catch { } activeVt = null; }
  document.documentElement.classList.remove("th-vt");
  watchOverlays(false); watchModal(false); watchSync(false); clearWRing();
  rafOff(); geo = null; cgeo = null; A = null; B = null; cardHold = 0; onLand = null;
  if (themeSnap && window.ecTheme) { window.ecTheme.restore(themeSnap); themeSnap = null; }
  if (typeof S !== "undefined" && S.pickOpen) S.pickOpen = false;
  if (unoffWasCollapsed !== null && typeof S !== "undefined" && S.regsCollapsed !== unoffWasCollapsed) {
    const rt = $("regTitle"); if (rt) rt.click();
  }
  unoffWasCollapsed = null;
  restoreOfficialReturn();
  /* Dọn toast cũ bị ẩn trong lúc hướng dẫn để không bất ngờ hiện lại ngay khi kết thúc tour */
  const tt = $("toast");
  if (tt && !tt.classList.contains("err")) { clearTimeout(tt._t); tt.hidden = true; tt.classList.remove("out", "ecTourToast"); }
  clkTour = 0; syncClock();
  clearDemoRows();
  ["ecRing", "ecTour", "ecWait", "ecUniPop", "ecThBar"].forEach(id => {
    const x = $(id);
    if (x) { x.classList.remove("vis", "anim", "waitclick", "side", "top", "pop", "in-sync", "pasting", "dock-tr", "dlmode", "aamode", "pill"); clearTimeout(x._ft); clearTimeout(x._pt); if (x._raf) cancelAnimationFrame(x._raf); x.hidden = true; }
  });
  if (restoreModal && hidModal) {
    hidModal = false;
    try { const dObj = curDirObj(); if (dObj && !dObj.exists && typeof openSetup === "function" && !isSetupOpen() && !isSyncOpen()) openSetup(appDirTool()); } catch { }
  } else {
    hidModal = false;
  }
}
function finish() {
  if (phase === "finishing") return;
  try { lsSet("ecTourDone", 1); } catch { }
  if (noMotion() || !live()) {
    stop(false);
    openDone();
    return;
  }
  phase = "finishing"; el = null;
  clearTimeout(stepT); stepT = 0; rafOff(); onLand = null; cardHold = 0;
  cardShow(false);
  ringShow(false, false);
  stepT = setTimeout(() => {
    if (phase !== "finishing") return;
    stop(false);
    openDone();
  }, 400);
}

/* ---------- 3. nối vào giao diện có sẵn ---------- */
function mountHelp() {
  if ($("ecHelp")) return;
  const fr = document.querySelector(".fright"), vb = $("verBtn"); if (!fr) return;
  const b = document.createElement("button");
  b.type = "button"; b.id = "ecHelp"; b.className = "helpbtn"; b.textContent = "?"; b.title = L().reopen;
  b.addEventListener("click", e => { e.stopPropagation(); stop(false); openWelcome(); });
  fr.insertBefore(b, vb || fr.firstChild);
}
document.addEventListener("click", e => {
  if (!phase) return;
  const sc = e.target && e.target.closest ? e.target.closest("#syncView [data-syncclose], #syncView .syx") : null;
  if (sc) { syncExitAt = Date.now(); return; }
  if (Date.now() - syncExitAt < 500 && e.target && e.target.closest && e.target.closest("#gear, #syncBtn, #openData, #themeBtn, #toolBtn")) {
    e.preventDefault(); e.stopPropagation();
  }
}, true);
document.addEventListener("click", e => {
  const b = e.target && e.target.closest ? e.target.closest("[data-wk-reload],[data-aanext],[data-aa-act],[data-wgo],[data-wlater],[data-wdone],[data-wcollab],[data-tcollabgo],[data-tcollabend],[data-tgot],[data-tnext],[data-tprev],[data-tskip],[data-tfinish],[data-todrop],[data-dpnext],[data-dropreplay],[data-tounoff],[data-unsimrun],[data-unsimnext],[data-totheme],[data-thwp],[data-thwptog],[data-thshow],[data-thpick],[data-thkeep],[data-thnext],[data-pkeep],#ecPick [data-l]") : null;
  if (b) {
    const d = b.dataset;
    /* Chặn click trên nút của chính tour (trừ ô chọn ngôn ngữ [data-l]) nổi xuống app.js gây render() thừa xóa dòng minh họa */
    if (d.l === undefined) e.stopPropagation();
    if (d.wkReload !== undefined) {
      if (wkLastInfo) {
        wkPendingReload = false;
        if (appDirTool() === "waku") renderWakuPop(wkLastInfo, false, true, true);
        else renderUniSideBySide(wkLastInfo, false, true, true);
      }
      if (phase === "wkReload1") {
        clearTimeout(stepT);
        stepT = setTimeout(() => {
          if (phase !== "wkReload1") return;
          const btn2 = pickUseBtn(usedIdx1);
          if (btn2) enterUseIntro2(btn2, false);
          else enterUseDone(true);
        }, noMotion() ? 0 : 520);
      } else if (phase === "wkReload2") {
        clearTimeout(stepT);
        stepT = setTimeout(() => { if (phase === "wkReload2") enterUseDone(false); }, noMotion() ? 0 : 560);
      }
      return;
    }
    if (d.aanext !== undefined) { advanceAaStep(); return; }
    if (d.aaAct !== undefined) {
      if (phase === "aaFlow1" || phase === "aaFlow2") advanceAaStep();
      else if (phase === "useDone") {
        if (d.aaAct === "imp") { aaStage = "paste"; renderAaPop(true); }
        else if (d.aaAct === "paste") { aaStage = "sel"; renderAaPop(true); }
        else if (d.aaAct === "sel") { aaStage = "done"; renderAaPop(true); }
      }
      return;
    }
    if (d.pkeep !== undefined) { endPick(); return; }
    if (d.l !== undefined) {
      if (pickLock) return;
      pickLock = 1;
      setTimeout(() => {
        paintPick();
        const r = $("ecPick") && $("ecPick").querySelector(".lprow.on");
        if (r) r.classList.add("go");
        pickT = setTimeout(endPick, 700);
      }, 0);
      return;
    }
    if (d.wlater !== undefined || d.wdone !== undefined) { try { lsSet("ecWelcome", 1); } catch { } closeWelcome(); setTimeout(() => { if (window.ecAutoSyncIfReady) window.ecAutoSyncIfReady(); }, 360); return; }
    if (d.wcollab !== undefined) { try { lsSet("ecWelcome", 1); } catch { } startCollabGuide(); return; }
    if (d.tcollabgo !== undefined) { runCollabAutoTaps(); return; }
    if (d.tcollabend !== undefined) { finishCollabGuide(); return; }
    if (d.wgo !== undefined) { try { lsSet("ecWelcome", 1); } catch { } closeWelcome(); start(); return; }
    if (d.tskip !== undefined) { if (phase === "collabPrep" || phase === "collabSnezh" || phase === "collabIntroWait" || phase === "collabDone") finishCollabGuide(); else stop(); return; }
    if (d.tfinish !== undefined) { finish(); return; }
    if (d.dpnext !== undefined) { advanceDropStage(); return; }
    if (d.tgot !== undefined) {
      if (phase === "gearIntro") enterGearWait();
      else if (phase === "syncIntro") enterSyncWait();
      else if (phase === "useIntro1") enterUseWait1();
      else if (phase === "useIntro2") enterUseWait2();
      return;
    }
    if (d.tprev !== undefined) {
      if (phase === "syncIntro") enterGearIntro(false);
      else if (phase === "syncDetail") enterSyncDetail(subIdx - 1, false);
      else if (phase === "mainDetail") enterMainDetail(subIdx - 1, false);
      else if (phase === "useIntro1") enterMainDetail(mainSubSteps().length - 1, false);
      else if (phase === "unoffDetail") enterUnoffDetail(subIdx - 1, false, 0, 0, true);
      else if (phase === "unoffSim") {
        if (unoffSimStage === "zip") enterUnoffDetail(1, true, 60);
        else if (unoffSimStage === "rename") enterUnoffSim("zip");
        else if (unoffSimStage === "move") enterUnoffSim("rename");
      }
      else if (phase === "themeIntro") enterUnoffIntro(true, 80);
      else if (phase === "themeWp") enterThemeIntro(true, 90);
      else if (phase === "themeShow") enterThemeWp(true);
      return;
    }
    if (d.tnext !== undefined) {
      if (phase === "gearIntro") enterSyncIntro(false);
      else if (phase === "syncDetail") enterSyncDetail(subIdx + 1, false);
      else if (phase === "sideIntro") enterMainDetail(0, false, 90, 440);
      else if (phase === "mainDetail") enterMainDetail(subIdx + 1, false);
      else if (phase === "unoffIntro") enterUnoffOpen();
      else if (phase === "unoffDetail") enterUnoffDetail(subIdx + 1, false);
      return;
    }
    if (d.unsimrun !== undefined) {
      if (phase === "unoffSim") runUnoffSim();
      return;
    }
    if (d.unsimnext !== undefined) {
      if (phase === "unoffSim") {
        if (unoffSimStage === "zip") enterUnoffSim("rename");
        else if (unoffSimStage === "rename") enterUnoffSim("move");
        else enterThemeFromUnoff();
      }
      return;
    }
    if (d.todrop !== undefined) {
      if (phase === "useDone") enterDropDemo();
      return;
    }
    if (d.dropreplay !== undefined) {
      if (phase === "dropDone") enterDropDemo();
      return;
    }
    if (d.tounoff !== undefined) {
      if (phase === "dropDone") enterUnoffIntro(true, 90);
      return;
    }
    if (d.totheme !== undefined) {
      if (phase === "unoffDetail" || phase === "unoffSim") enterThemeFromUnoff();
      return;
    }
    if (d.thwp !== undefined) {
      if (phase === "themeIntro") enterThemeWp();
      return;
    }
    if (d.thwptog !== undefined) {
      if (phase === "themeWp") { clearTimeout(stepT); setWpDemo(!wpDemoOn, true); }
      return;
    }
    if (d.thshow !== undefined) {
      if (phase === "themeIntro" || phase === "themeWp") enterThemeShow();
      return;
    }
    if (d.thpick !== undefined) {
      if (phase === "themeShow") applyCookedTheme(d.thpick, true);
      return;
    }
    if (d.thkeep !== undefined) {
      if (phase === "themeShow") enterSupportEnd(true);
      return;
    }
    if (d.thnext !== undefined) {
      if (phase === "themeShow") enterSupportEnd(false);
      return;
    }
  }
  if (!live()) return;
  if (phase === "gearModal" && e.target && e.target.closest && e.target.closest("#mbody [data-pick], #mbody [data-browse]")) {
    gearManual = true;
    return;
  }
  /* Đổi ngôn ngữ trong kho tải: chỉ bám lại phần tử mới sau renderSync(), không reload thẻ hướng dẫn và cập nhật tên ngôn ngữ ở câu nhắc tải tự do */
  if (e.target && e.target.closest && e.target.closest("#syncView [data-synclang]")) {
    if (phase === "syncDetail") {
      setTimeout(() => {
        if (phase !== "syncDetail" || !isSyncOpen()) return;
        const list = syncSubSteps(), item = list[subIdx];
        if (item && item.node && vis(item.node)) { el = item.node; fly(0); }
      }, 0);
    } else if (phase === "syncFree") {
      setTimeout(() => { if (phase === "syncFree" && isSyncOpen()) showWait(s2freeText(), true); }, 0);
    }
    return;
  }
  if ((phase === "syncDetail" || phase === "syncFree" || phase === "syncDoneClose") && e.target && e.target.closest && e.target.closest("#syncView [data-syncall], #syncView [data-syncsel]")) {
    /* Người dùng bấm tải trong kho -> lặng lẽ chờ tải xong rồi nhắc bấm × khi đã tải đủ */
    enterSyncDownloading();
    return;
  }
  if (phase === "collabSnezh" && e.target && e.target.closest && e.target.closest('#regs .reg[data-r="Snezhnaya"]')) {
    const now = Date.now();
    collabTaps = (now - collabTapAt > 4000) ? 1 : Math.min(10, collabTaps + 1);
    collabTapAt = now;
    const chip = $("ecTour") && $("ecTour").querySelector(".tcchip");
    if (chip) chip.innerHTML = '<span>→</span>Snezhnaya · ' + collabTaps + '/10';
    if (collabAutoRunning) showWait(L().col1Wait.replace("{n}", collabTaps));
    if (isCollabPending()) { enterCollabIntroWait(); return; }
    if (collabTaps >= 10) setTimeout(() => { if (phase === "collabSnezh" && isCollabPending()) enterCollabIntroWait(); }, 0);
    return;
  }
  if (phase === "unoffIntro" && e.target && e.target.closest && e.target.closest("#unoff")) {
    e.preventDefault(); e.stopPropagation();
    enterUnoffOpen();
    return;
  }
  /* Chặn click trên dòng minh họa (khi chưa tải file thật) để tự mở README mẫu & đổi trạng thái Dùng mà không ghi đĩa */
  if (demoActive && e.target && e.target.closest && e.target.closest('#list .row[data-tourdemo="1"]')) {
    const db = e.target.closest("button");
    if (db) {
      e.preventDefault(); e.stopPropagation();
      if (db.dataset.rd !== undefined) {
        if (phase === "mainDetail") {
          const curStep = mainSubSteps()[subIdx];
          if (curStep && curStep.isRd) rdOpened = true;
          rafOff(); onLand = null; cardHold = 0;
        }
        const t = L();
        try { if (typeof openReader === "function") openReader("README.txt", t.dmRd, t.dmTag); } catch { }
        return;
      }
      if (db.dataset.use !== undefined) {
        const idxStr = db.dataset.use;
        demoUsed = Number(idxStr);
        renderDemoRows();
        const activeRow = document.querySelector('#list .row[data-tourdemo="1"].inuse');
        if (activeRow && window.ecMotion && window.ecMotion.pulseRow) window.ecMotion.pulseRow(activeRow);
        if (phase === "useIntro1" || phase === "useWait1") handleFirstUseDone(db, idxStr);
        else if (phase === "useDone") {
          const info = readUseInfo(db, idxStr);
          setTimeout(() => { if (phase === "useDone" && !isAnyModal()) showUniPop(info, true, true); }, noMotion() ? 0 : 120);
        } else if (idxStr !== usedIdx1) handleSecondUseDone(db, idxStr);
        else {
          const info = readUseInfo(db, idxStr);
          setTimeout(() => { if (live() && !isAnyModal()) showUniPop(info, true, true); }, noMotion() ? 0 : 120);
        }
        return;
      }
    }
    return;
  }
  if (phase === "mainDetail" && e.target && e.target.closest && e.target.closest("#list button[data-rd]")) {
    /* Mở README trong bước nhấn mạnh README -> hủy animation đang bay; đóng README xong tự sang bước Dùng */
    const curStep = mainSubSteps()[subIdx];
    if (curStep && curStep.isRd) rdOpened = true;
    rafOff(); onLand = null; cardHold = 0;
    return;
  }
  if ((phase === "useIntro1" || phase === "useWait1" || phase === "useIntro2" || phase === "useWait2" || phase === "useDone") && e.target && e.target.closest) {
    const ab = isAntiTool() ? e.target.closest("#aaBundle") : null;
    if (ab && (phase === "useIntro2" || phase === "useWait2" || phase === "useDone")) {
      aaInfo = readAaBundleInfo();
      if (phase === "useDone") { aaMode = "bundle"; aaStage = "done"; renderAaPop(true); }
      else enterAaStep("bundle", "imp");
      return;
    }
    const ub = e.target.closest("#list button[data-use]");
    if (ub) {
      if (phase === "useIntro1" || phase === "useWait1") handleFirstUseDone(ub, ub.dataset.use);
      else if (phase === "useDone") {
        const info = readUseInfo(ub, ub.dataset.use);
        setTimeout(() => { if (phase === "useDone" && !isAnyModal()) showUniPop(info, true, true); }, noMotion() ? 0 : 120);
      } else if (ub.dataset.use !== usedIdx1) handleSecondUseDone(ub, ub.dataset.use);
      else {
        const info = readUseInfo(ub, ub.dataset.use);
        setTimeout(() => { if (live() && !isAnyModal()) showUniPop(info, true, true); }, noMotion() ? 0 : 120);
      }
    }
  }
}, true);

document.addEventListener("keydown", e => {
  if ((e.ctrlKey || e.metaKey) && String(e.key || "").toLowerCase() === "v" && (phase === "aaFlow1" || phase === "aaFlow2" || phase === "useDone") && aaStage === "paste") {
    e.preventDefault(); e.stopPropagation();
    if (phase === "useDone") { aaStage = "sel"; renderAaPop(true); }
    else advanceAaStep();
    return;
  }
  if (e.key === "Escape") {
    const pk = $("ecPick");
    if (pk && !pk.hidden) { endPick(); e.stopPropagation(); return; }
    const w = $("ecWelcome");
    if (live() && phase !== "gearModal" && phase !== "syncFree" && phase !== "syncDoneClose" && phase !== "syncDownloading" && !mainPaused) { stop(); e.stopPropagation(); }
    else if (!live() && w && !w.hidden) { try { lsSet("ecWelcome", 1); } catch { } closeWelcome(); }
    return;
  }
}, true);

document.addEventListener("scroll", () => fly(150, null, true), true);
addEventListener("resize", () => fly(180, null, true));

/* đổi ngôn ngữ giữa chừng: chỉ vẽ lại khi thuộc tính lang thực sự đổi (tránh render() gán lại cùng lang làm nháy tour / mở lại welcome) */
let lastLang = document.documentElement.lang || LANG();
new MutationObserver(() => {
  const curLang = document.documentElement.lang || LANG();
  if (curLang === lastLang) return;
  lastLang = curLang;
  const hb = $("ecHelp"); if (hb) hb.title = L().reopen;
  const pk = $("ecPick"); if (pk && !pk.hidden) paintPick();
  const w = $("ecWelcome"); if (w && !w.hidden && !w.classList.contains("closing")) { if (welcomeMode === "done") openDone(); else openWelcome(); }
  if (!live()) return;
  if (demoActive) { if (demoMode === "unoff") renderUnoffDemoRows(); else renderDemoRows(); }
  const up = $("ecUniPop");
  if (up && !up.hidden && uniPopState) showUniPop(uniPopState, uniPopState.isReplace, false);
  if (phase === "gearIntro") enterGearIntro(true);
  else if (phase === "gearWait") showWait(L().g1w);
  else if (phase === "gearModal") syncGearModal();
  else if (phase === "syncIntro") enterSyncIntro(true);
  else if (phase === "syncWait") showWait(L().s1w);
  else if (phase === "syncDetail" && !cardHold) enterSyncDetail(subIdx, true);
  else if (phase === "syncFree") showWait(s2freeText(), true);
  else if (phase === "syncDownloading") showWait(L().s2dlWait, true);
  else if (phase === "syncDoneClose") showWait(L().s2dlDone, true);
  else if (phase === "sideIntro") enterSideIntro(true);
  else if (phase === "mainDetail" && !cardHold && !mainPaused) enterMainDetail(subIdx, true);
  else if (phase === "useIntro1" && !cardHold && !mainPaused) enterUseIntro1(true);
  else if (phase === "useWait1" && !mainPaused) showWait(L().u1W);
  else if (phase === "useIntro2" && !cardHold && !mainPaused) enterUseIntro2(null, true);
  else if (phase === "useWait2" && !mainPaused) showWait(L().u2W);
  else if (phase === "useDone" && !cardHold && !mainPaused) enterUseDone(usedSingle);
  else if (phase === "unoffIntro") enterUnoffIntro(true);
  else if (phase === "unoffDetail" && !cardHold) enterUnoffDetail(subIdx, true);
  else if (phase === "unoffSim" && unoffSimStage) enterUnoffSim(unoffSimStage);
  else if (phase === "themeIntro" && !cardHold) enterThemeIntro(true);
  else if (phase === "themeWp") renderWpBar();
  else if (phase === "themeShow") renderThBar();
  else if (phase === "supportEnd") enterSupportEnd(false);
}).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

/* ---------- 4. chạy ---------- */
const boot = () => {
  mountHelp();
  let seen = 0, saved = null;
  try { seen = lsGet("ecWelcome", 0); saved = lsGet("ecLang", null); } catch { seen = 1; }
  if (seen) return;
  setTimeout(() => {
    if ($("ecWelcome") && !$("ecWelcome").hidden) return;
    if (!saved && !S.collab && LANGS[S.lang]) { openPick(); return; }
    openWelcome();
  }, 1100);
};
if (document.readyState === "complete") boot();
else addEventListener("load", () => setTimeout(boot, 120));
})();
