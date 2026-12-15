/* tour.js — cửa sổ chào mừng lần đầu + hướng dẫn nhanh kiểu spotlight.
   Nạp SAU app.js (xem index.html) nên dùng được UI / S / $ / lsGet / lsSet / toast.
   Tự tạo toàn bộ DOM của nó, không sửa markup sẵn có, không chặn thao tác thật của người dùng. */
(() => {
if (typeof document === "undefined" || typeof UI === "undefined" || typeof $ !== "function") return;

/* ---------- chữ cho 6 ngôn ngữ (cùng khuôn với EXTRA / EXTRAN trong app.js) ---------- */
const STR = {
vi:{title:"Chào mừng bạn đến với Electro Cat",sub:"Nơi giữ toàn bộ file waypoint Genshin Impact của bạn, gọn theo vùng · ngôn ngữ · loại file.",
 b1:"**Tải dữ liệu** ngay trong app, không phải tự giải nén.",b2:"**Kéo thả** file .zip vào cửa sổ: app đọc tên file để xếp đúng chỗ.",b3:"Bấm **Dùng** để nạp file vào thư mục Uni của launcher.",
 go:"Xem hướng dẫn nhanh",sec1:"Ba bước là dùng được",sec2:"Toàn bộ chức năng của app",sec3:"Phím tắt",k1:"nhảy vào ô tìm",k2:"đổi vùng đất",k3:"đổi loại file",k4:"đóng hộp đang mở",later:"Thôi, để sau",next:"Tiếp tục",prev:"Quay lại",done:"Xong rồi",skip:"Bỏ qua",of:"Bước {a}/{b}",
 note:"Hướng dẫn không chặn chuột: bạn bấm vào nút thật ngay khi đang đọc.",wait:"Đang chờ bạn làm xong hộp thoại…",reopen:"Hướng dẫn sử dụng",endT:"Đã xong hướng dẫn nhanh. Bấm ? ở góc dưới màn hình để xem lại.",
 p1:"Chọn ngôn ngữ bạn dùng",p2:"Electro Cat giữ file waypoint riêng theo từng thứ tiếng. Chọn tiếng bạn đang chơi: giao diện, phần hướng dẫn và mọi file app tự tải sau này đều theo ngôn ngữ đó.",p3:"Đang dùng",p4:"Giữ nguyên",p5:"Bấm vào một ô: mọi thứ đổi sang tiếng đó ngay, rồi tab chào mừng mở tiếp."},
en:{title:"Welcome to Electro Cat",sub:"One tidy home for your Genshin Impact waypoint files, sorted by region · language · file type.",
 b1:"**Download data** right inside the app — no manual unpacking.",b2:"**Drag & drop** a .zip onto the window: the app reads its name and files it correctly.",b3:"Press **Use** to load a file into the launcher's Uni folder.",
 go:"Take the quick tour",sec1:"Three steps and you're set",sec2:"Everything the app does",sec3:"Shortcuts",k1:"jump to the search box",k2:"switch region",k3:"switch file type",k4:"close the open dialog",later:"Maybe later",next:"Next",prev:"Back",done:"Done",skip:"Skip",of:"Step {a}/{b}",
 note:"The tour never blocks your clicks — press the real buttons while you read.",wait:"Waiting for you to finish the dialog…",reopen:"User guide",endT:"Quick tour finished. Press ? in the bottom corner to see it again.",
 p1:"Choose your language",p2:"Electro Cat keeps waypoint files per language. Pick the one you play in — the interface, this guide and every file the app downloads later all follow it.",p3:"In use",p4:"Keep it",p5:"Tap a tile and everything switches to that language at once, then the welcome tab opens."},
ru:{title:"Добро пожаловать в Electro Cat",sub:"Один аккуратный дом для ваших вэйпоинтов Genshin Impact: регион · язык · тип файла.",
 b1:"**Скачивайте данные** прямо в приложении — распаковывать ничего не нужно.",b2:"**Перетащите** .zip в окно: приложение прочитает имя и разложит по местам.",b3:"Нажмите **Применить**, чтобы положить файл в папку uni лаунчера.",
 go:"Краткий обзор",sec1:"Три шага",sec2:"Все возможности",sec3:"Клавиши",k1:"перейти к поиску",k2:"сменить регион",k3:"сменить тип файла",k4:"закрыть окно",later:"Позже",next:"Далее",prev:"Назад",done:"Готово",skip:"Пропустить",of:"Шаг {a}/{b}",
 note:"Подсказки не мешают кликать — нажимайте настоящие кнопки прямо во время обзора.",wait:"Ждём, пока вы закончите с окном…",reopen:"Инструкция",endT:"Обзор завершён. Нажмите ? в нижнем углу, чтобы открыть снова.",
 p1:"Выберите язык",p2:"Electro Cat хранит вэйпоинты отдельно для каждого языка. Выберите тот, на котором играете: интерфейс, подсказки и все будущие загрузки будут на нём.",p3:"Сейчас",p4:"Оставить",p5:"Нажмите плитку — всё сразу сменит язык, затем откроется приветствие."},
pt:{title:"Bem-vindo ao Electro Cat",sub:"Um lugar só para os seus arquivos de waypoints de Genshin Impact, por região · idioma · tipo.",
 b1:"**Baixe os dados** direto no app, sem descompactar nada na mão.",b2:"**Arraste** um .zip para a janela: o app lê o nome e organiza sozinho.",b3:"Clique em **Usar** para mandar o arquivo à pasta uni do launcher.",
 go:"Ver o tour rápido",sec1:"Três passos e pronto",sec2:"Todos os recursos",sec3:"Atalhos",k1:"ir para a busca",k2:"trocar de região",k3:"trocar de tipo",k4:"fechar a janela aberta",later:"Depois",next:"Próximo",prev:"Voltar",done:"Concluído",skip:"Pular",of:"Passo {a}/{b}",
 note:"O guia não bloqueia o mouse: clique nos botões de verdade enquanto lê.",wait:"Aguardando você terminar a janela…",reopen:"Guia de uso",endT:"Tour concluído. Toque em ? no canto inferior para ver de novo.",
 p1:"Escolha o seu idioma",p2:"O Electro Cat guarda os waypoints por idioma. Escolha o que você joga: interface, guia e todos os arquivos baixados depois seguem esse idioma.",p3:"Em uso",p4:"Manter",p5:"Toque num quadro: tudo muda para aquele idioma na hora e a boas-vindas abre em seguida."},
zh:{title:"欢迎使用 Electro Cat",sub:"你的原神路径点文件的统一存放处：按地区 · 语言 · 类型整理。",
 b1:"在应用内直接**下载数据**，无需手动解压。",b2:"把 .zip **拖进窗口**，应用按文件名自动归类。",b3:"点击**使用**，把文件载入启动器的 uni 文件夹。",
 go:"查看快速引导",sec1:"三步就能用",sec2:"全部功能",sec3:"快捷键",k1:"跳到搜索框",k2:"切换地区",k3:"切换标签",k4:"关闭当前对话框",later:"以后再说",next:"继续",prev:"返回",done:"完成",skip:"跳过",of:"第 {a}/{b} 步",
 note:"引导不会挡住鼠标，你可以边看边点真正的按钮。",wait:"正在等你完成当前的对话框…",reopen:"使用说明",endT:"快速引导已结束，点击右下角的 ? 可随时重看。",
 p1:"选择你要使用的语言",p2:"Electro Cat 按语言分开存放路径点文件。选你在游戏里用的语言：界面、引导以及之后自动下载的文件都会跟随它。",p3:"当前",p4:"保持不改",p5:"点一格，所有文字立刻换成那种语言，然后继续打开欢迎页。"},
ja:{title:"Electro Cat へようこそ",sub:"Genshin Impact のウェイポイントファイルを地域・言語・種類で整理しておく場所です。",
 b1:"アプリ内でそのまま**データをダウンロード**、解凍は不要です。",b2:".zip をウィンドウに**ドラッグ＆ドロップ**すると名前を読み取って分類します。",b3:"「**使用**」でランチャーの uni フォルダに読み込みます。",
 go:"かんたん案内を見る",sec1:"3ステップで完了",sec2:"アプリの機能一覧",sec3:"ショートカット",k1:"検索へ移動",k2:"地域を切替",k3:"タブを切替",k4:"開いている箱を閉じる",later:"あとで",next:"次へ",prev:"戻る",done:"完了",skip:"スキップ",of:"ステップ {a}/{b}",
 note:"案内中もクリックは止まらないので、実際のボタンを押しながら読めます。",wait:"ダイアログの操作が終わるまで待っています…",reopen:"使い方ガイド",endT:"かんたん案内が終わりました。右下の ? からいつでも見直せます。",
 p1:"使う言語を選んでください",p2:"Electro Cat は言語ごとにウェイポイントファイルを分けています。プレイ中の言語を選ぶと、UI・案内・これから自動ダウンロードするファイルもすべてその言語になります。",p3:"現在",p4:"このまま",p5:"タイルを押すとその言語へ切り替わり、そのままウェルカム画面へ進みます。"},
};
const STEPS = [
 /* bước đầu tiên là nối thư mục uni: chưa trỏ đúng đường của launcher thì nút Dùng chưa chạy được */
 {sel:["#gear"],chipSel:"#gear",h:{vi:"Nối thư mục Uni",en:"Connect the Uni folder",ru:"Папка uni",pt:"Conectar a pasta uni",zh:"连接 uni 文件夹",ja:"uni フォルダを設定"},
  d:{vi:"Chọn thư mục mà launcher đọc waypoint. Nút Dùng chỉ chạy được sau bước này.",en:"Point the app at the folder the launcher reads. The Use button works only after this step.",ru:"Укажите папку, из которой лаунчер читает вэйпоинты. Кнопка «Применить» заработает после этого.",pt:"Indique a pasta que o launcher lê. O botão Usar só funciona depois deste passo.",zh:"指定启动器读取的文件夹，完成这一步“使用”按钮才会生效。",ja:"ランチャーが読み込むフォルダを指定します。設定するまで「使用」は使えません。"}},
 {sel:["#syncBtn"],chipSel:"#syncBtn",h:{vi:"Tải dữ liệu có sẵn",en:"Download ready-made data",ru:"Скачать готовые файлы",pt:"Baixar arquivos prontos",zh:"下载现成数据",ja:"できあいのデータを取得"},
  d:{vi:"Mở kho của ElectroCat, chọn thứ bạn thiếu rồi bấm tải — app tự giải nén và xếp vào đúng vùng / ngôn ngữ / loại.",en:"Open the ElectroCat repo, tick what you need and download — unpacking and filing by region / language / type happens automatically.",ru:"Откроется репозиторий ElectroCat: отметьте нужное и скачайте — распаковка и раскладка по региону / языку / типу произойдут сами.",pt:"Abre o repositório do ElectroCat: marque o que falta e baixe — descompactar e organizar por região / idioma / tipo é automático.",zh:"打开 ElectroCat 仓库，勾选需要的内容下载，解压和归类全部自动完成。",ja:"ElectroCat の庫が開きます。必要な物を選んでダウンロードすれば、解凍も分類も自動です。"}},
 {sel:["aside","#regs","#regTitle"],h:{vi:"Chọn vùng đất",en:"Pick a region",ru:"Выбор региона",pt:"Escolha a região",zh:"选择地区",ja:"地域を選ぶ"},
  d:{vi:"Cột bên trái là các vùng. Mục Khác chứa file nhiều vùng, còn File Không Chính Thức là những thứ bạn tự thêm.",en:"The left column lists the regions. Other holds multi-region files, Unofficial holds what you added yourself.",ru:"Столбец слева — это регионы. «Прочее» содержит файлы нескольких регионов, «Неофициальные» — добавленные вами.",pt:"A coluna da esquerda são as regiões. \"Outros\" guarda arquivos de várias regiões e \"Não oficiais\" o que você adicionou.",zh:"左侧一栏是各个地区。“其他”存放跨区域文件，“非官方”是你自己添加的内容。",ja:"左の欄が地域一覧です。「その他」は複数地域のファイル、「非公式」は自分で追加した物です。"}},
 {sel:["#langs"],chipSel:"#langs .langbtn",h:{vi:"Chọn ngôn ngữ",en:"Pick a language",ru:"Выбор языка",pt:"Escolha o idioma",zh:"选择语言",ja:"言語を選ぶ"},
  d:{vi:"Mỗi thứ tiếng có bộ file waypoint riêng; đổi ở đây cũng đổi luôn chữ của giao diện.",en:"Each language keeps its own waypoint set; switching here changes the interface text too.",ru:"У каждого языка свой набор вэйпоинтов; переключение меняет и текст интерфейса.",pt:"Cada idioma tem seu próprio conjunto de waypoints; trocar aqui muda também o texto da interface.",zh:"每种语言都有独立的一套路径点，切换这里也会同时更改界面文字。",ja:"言語ごとに別々のウェイポイントセットを持っています。ここを変えるとUIの文字も変わります。"}},
 {sel:["#tabs","#kfilter"],h:{vi:"Chọn loại file",en:"Choose a file type",ru:"Выбор типа файла",pt:"Escolha o tipo de arquivo",zh:"选择文件类型",ja:"種類のタブ"},
  d:{vi:"File tổng, File chia lẻ, Điểm tele, Thần đồng, Rương Mora… mỗi tab một danh sách. Phím ← → chuyển tab.",en:"Master, Split, Teleport, Oculi, Mora Chests… one list per tab. Arrow ← → switches tabs.",ru:"Общие, отдельные, Телепорт, Очи, Ящики Моры… у каждой вкладки свой список. Стрелки ← → переключают их.",zh:"整合文件、分类文件、传送锚点、神瞳、摩拉宝箱……每个标签一份列表，按 ← → 切换。",pt:"Gerais, separados, Teleporte, Olhos, Baús de Mora… uma lista por aba. Setas ← → trocam de aba.",ja:"統合・分割・ワープポイント・神の瞳・モラ宝箱など、タブごとに別の一覧です。← → で切替できます。"}},
 {sel:["#tools","#q"],chipSel:"#q",h:{vi:"Tìm và sắp xếp",en:"Search and sort",ru:"Поиск и сортировка",pt:"Buscar e ordenar",zh:"搜索与排序",ja:"検索と並び替え"},
  d:{vi:"Gõ tên để lọc danh sách, phím / nhảy thẳng vào ô tìm, ↑ ↓ đổi vùng đang xem.",en:"Type to filter, / jumps into the search box, ↑ ↓ move through regions.",ru:"Печатайте для фильтра, «/» ведёт в поиск, ↑ ↓ переключают регион.",pt:"Digite para filtrar, / leva à busca, ↑ ↓ mudam a região.",zh:"输入名称即可筛选，按 / 直接跳到搜索框，↑ ↓ 切换地区。",ja:"入力すると絞り込まれ、/ で検索へ移動、↑ ↓ で地域を移動します。"}},
 {sel:["#list .row .btn.pri","#list .row a.btn.pri","#list"],cond:()=>!!document.querySelector("#list .row"),chipSel:"#list .row .btn.pri",h:{vi:"Nạp file vào game",en:"Load a file into the game",ru:"Загрузить файл",pt:"Aplicar um arquivo",zh:"把文件载入游戏",ja:"ファイルを読み込む"},
  d:{vi:"Bấm Dùng trên dòng bạn muốn. Nên mở README trước để đọc lưu ý của người làm file.",en:"Press Use on the row you want — opening the README first shows the author's own notes.",ru:"Нажмите «Применить» в нужной строке; сначала стоит прочитать README от автора файла.",pt:"Clique em Usar na linha desejada — vale abrir o README e ler as observações do autor.",zh:"在想要的行点击“使用”。建议先打开 README 看作者写的说明。",ja:"使いたい行の「使用」を押します。先にREADMEで作者のメモを読むのがおすすめです。"}},
];
/* ---------- 1b. bộ icon + danh sách chức năng cho cửa sổ chào mừng ---------- */
const IC = {
  store:'<path d="M12 9.75v6.75m0 0-3-3m3 3 3-3m-8.25 6a4.5 4.5 0 0 1-1.41-8.775 5.25 5.25 0 0 1 10.233-2.33 3 3 0 0 1 3.758 3.848A3.752 3.752 0 0 1 18 19.5H6.75Z"/>',
  drop:'<path d="M12 3v10m0 0 3.4-3.4M12 13l-3.4-3.4M4 16.4V19a1.6 1.6 0 0 0 1.6 1.6h12.8A1.6 1.6 0 0 0 20 19v-2.6"/>',
  map:'<path d="M9 4.5 3.8 6.8A1.4 1.4 0 0 0 3 8.1v10.2l6-2.3 6 2.3 6-2.3V5.9a1.4 1.4 0 0 0-.8-1.4L15 2.2 9 4.5Zm0 0v11.5m6-9.2v11.5"/>',
  globe:'<path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0 0c2.4-2.4 3.6-5.4 3.6-9S14.4 5.4 12 3.6M12 21c-2.4-2.4-3.6-5.4-3.6-9S9.6 5.4 12 3.6M3.6 9.3h16.8M3.6 14.7h16.8"/>',
  tabs:'<path d="M4 6.6h16M4 12h16M4 17.4h10"/>',
  search:'<path d="m21 21-5.2-5.2m0 0a7.5 7.5 0 1 0-10.6-10.6 7.5 7.5 0 0 0 10.6 10.6Z"/>',
  use:'<path d="M13 2 4.6 13.4H11l-1 8.6 9.4-12H12.6z"/>',
  doc:'<path d="M8.5 3h6l4 4v13a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Zm0 0v6h6M9.5 14h6M9.5 17h4"/>',
  folder:'<path d="M3 7.5A1.5 1.5 0 0 1 4.5 6h4l2 2.5h7A1.5 1.5 0 0 1 19 10v7.5A1.5 1.5 0 0 1 17.5 19h-13A1.5 1.5 0 0 1 3 17.5v-10Z"/>',
  theme:'<path d="M12 3a9 9 0 1 0 0 18c1.4 0 1.9-1 1.4-1.9-.5-1 0-2.1 1.3-2.1H18a3 3 0 0 0 3-3c0-5-4-11-9-11ZM8 11.6h.01M8.5 8h.01M12 6.6h.01M15.4 8h.01"/>'
};
const svg24 = p => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + "</svg>";
const FEAT = [
  {ic:"store",t:{vi:"Kho dữ liệu",en:"Data store",ru:"Хранилище",pt:"Repositório",zh:"数据仓库",ja:"データ庫"},
   d:{vi:"Tải file waypoint có sẵn ngay trong app, tự giải nén và xếp đúng vùng.",en:"Download ready-made waypoint sets in-app; unpacking and filing happen on their own.",ru:"Готовые наборы вэйпоинтов качаются в приложении и раскладываются сами.",pt:"Baixe conjuntos prontos direto no app; descompactar e organizar é automático.",zh:"在应用内下载现成路径点，解压归类全部自动。",ja:"できあいのセットをアプリで入手、解凍も分類も自動。"}},
  {ic:"drop",t:{vi:"Kéo thả .zip",en:"Drag & drop .zip",ru:"Перетаскивание",pt:"Arrastar .zip",zh:"拖放 .zip",ja:"ドラッグ＆ドロップ"},
   d:{vi:"Thả file vào cửa sổ: app đọc tên file để nhận vùng, ngôn ngữ, loại.",en:"Drop a file on the window — the app reads its name to guess region, language and type.",ru:"Бросьте файл в окно: имя подскажет регион, язык и тип.",pt:"Solte o arquivo na janela: o nome indica região, idioma e tipo.",zh:"拖进窗口，按文件名识别地区、语言与类型。",ja:"窓に放り込むと名前を読んで地域・言語・種類を判定。"}},
  {ic:"map",t:{vi:"Vùng đất",en:"Regions",ru:"Регионы",pt:"Regiões",zh:"地区",ja:"地域"},
   d:{vi:"Danh sách vùng bên trái, từ Mondstadt tới Nod-Krai, kèm Mục Khác và File Không Chính Thức.",en:"The left sidebar holds every region, Mondstadt through Nod-Krai, plus Other and Unofficial files.",ru:"Список слева: от Мондштадта до Нода-Края, плюс «Прочее» и «Неофициальные».",pt:"A barra esquerda traz todas as regiões, de Mondstadt a Nod-Krai, mais Outros e Não oficiais.",zh:"左侧列表从蒙德到挪德卡莱，另有“其他”与“非官方”。",ja:"左メニューはモンドからノードクライまで、「その他」「非公式」も。"}},
  {ic:"globe",t:{vi:"6 ngôn ngữ",en:"6 languages",ru:"6 языков",pt:"6 idiomas",zh:"6 种语言",ja:"6 言語"},
   d:{vi:"Đổi ngôn ngữ là đổi cả bộ file lẫn chữ của giao diện, font cũng theo tiếng.",en:"Switching language changes the file set and the interface text; the font follows too.",ru:"Смена языка меняет и файлы, и текст интерфейса; шрифт тоже подстраивается.",pt:"Trocar o idioma muda os arquivos e o texto da interface; a fonte acompanha.",zh:"切换语言会同时换文件与界面文字，字体也跟着变。",ja:"言語を変えるとファイルもUI文字もフォントも切り替わります。"}},
  {ic:"tabs",t:{vi:"Loại file",en:"File types",ru:"Типы файлов",pt:"Tipos de arquivo",zh:"文件类型",ja:"ファイル種類"},
   d:{vi:"Tab phía trên: File tổng, chia lẻ, Điểm tele, Thần đồng, Rương Mora, Đặc sản địa phương.",en:"Top tabs: master, split, teleport waypoints, Oculi, Mora chests, local specialties.",ru:"Вкладки сверху: общие, отдельные, телепорты, Очи, ящики Моры, локальные товары.",pt:"Abas no topo: gerais, separados, teletransporte, Olhos, baús de Mora, especialidades.",zh:"顶部标签：整合、分列、传送锚点、神瞳、摩拉宝箱、地方特产。",ja:"上部タブ：統合・分割・ワープ・神の瞳・モラ宝箱・名産品。"}},
  {ic:"search",t:{vi:"Tìm & sắp xếp",en:"Search & sort",ru:"Поиск и сортировка",pt:"Buscar e ordenar",zh:"搜索与排序",ja:"検索と並び替え"},
   d:{vi:"Ô lọc, bảng sắp xếp; phím / nhảy tới tìm, ↑ ↓ đổi vùng, ← → đổi tab.",en:"Filter box and sort menu; / jumps to search, Up/Down switch region, Left/Right change tab.",ru:"Фильтр и сортировка; «/» — в поиск, ↑↓ — регион, ←→ — вкладка.",pt:"Filtro e ordenação; / vai à busca, ↑ ↓ trocam região, ← → a aba.",zh:"筛选框与排序；/ 跳到搜索，↑ ↓ 换地区，← → 换标签。",ja:"絞り込みと並び替え、/ で検索、↑ ↓ で地域、← → でタブ。"}},
  {ic:"use",t:{vi:"Nạp vào game",en:"Load into the game",ru:"Загрузка в игру",pt:"Aplicar no jogo",zh:"载入游戏",ja:"ゲームに反映"},
   d:{vi:"Bấm Dùng để chép file vào thư mục uni của launcher, bấm Hoàn tác để trả lại.",en:"Use copies the file into the launcher's uni folder; Undo puts everything back.",ru:"«Применить» кладёт файл в папку uni лаунчера, «Отменить» возвращает назад.",pt:"Usar copia o arquivo para a pasta uni do launcher; Desfazer devolve.",zh:"点击“使用”写入启动器的 uni 文件夹，“撤销”可还原。",ja:"「使用」でランチャーのuniフォルダへ、「取り消し」で戻せます。"}},
  {ic:"doc",t:{vi:"README & Ghim",en:"README & pin",ru:"README и закладки",pt:"README e fixar",zh:"README 与收藏",ja:"READMEと固定"},
   d:{vi:"Đọc lưu ý của người làm file trước khi dùng; ghim ⭐ những file hay mở.",en:"Read the author's notes before using a file; star the ones you open often.",ru:"Читайте заметки автора перед применением; ⭐ для часто открываемых.",pt:"Leia as notas do autor antes de usar; fixe ⭐ os que mais abre.",zh:"使用前先读作者说明，用 ⭐ 固定常用文件。",ja:"使う前に作者のメモを確認、よく使う物は⭐で固定。"}},
  {ic:"folder",t:{vi:"Thư mục",en:"Folders",ru:"Папки",pt:"Pastas",zh:"文件夹",ja:"フォルダ"},
   d:{vi:"Nút thư mục mở nơi cất file, ⚙ nối thư mục uni, ⭐ hiện mục đã ghim, 🧹 dọn file trùng.",en:"The folder button opens where files live, gear links the uni folder, star shows pinned items, broom cleans duplicates.",ru:"Кнопка папки открывает хранилище, ⚙ привязывает uni, ⭐ — закладки, метла — дубликаты.",pt:"Pasta abre o armazenamento, ⚙ liga a pasta uni, ⭐ mostra fixados, vassoura limpa duplicados.",zh:"文件夹按钮打开存放处，⚙ 关联 uni 目录，⭐ 看收藏，🧹 清理重复。",ja:"フォルダで保存先を開き、⚙ でuniを指定、⭐ で固定一覧、🧹 で重複整理。"}},
  {ic:"theme",t:{vi:"Giao diện",en:"Interface",ru:"Интерфейс",pt:"Interface",zh:"界面",ja:"見た目"},
   d:{vi:"Chủ đề màu, ảnh nền, cỡ chữ, tắt hiệu ứng; app tự kiểm tra bản mới mỗi ngày.",en:"Colour themes, background image, text size, motion off — and a daily update check.",ru:"Темы, фон, размер текста, отключение анимаций; ежедневная проверка обновлений.",pt:"Temas, imagem de fundo, tamanho do texto, animações off; checagem diária de updates.",zh:"配色主题、背景图、字号、关闭动效，并每天自动检查更新。",ja:"テーマ・背景・文字サイズ・動きOFF、更新確認も毎日自動。"}},
];

/* ---------- tiện ích ---------- */
const LANG = () => (typeof S !== "undefined" && S.lang) || "vi";
const esc2 = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const T = s => esc2(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
const L = () => STR[LANG()] || STR.vi;
/* chỉ coi là "nhìn thấy" khi phần tử có kích thước thật (ẩn bởi [hidden] / display:none thì bỏ bước) */
const vis = el => {
  if (!el || el.hidden) return false;
  const cs = getComputedStyle(el);
  if (cs.display === "none" || cs.visibility === "hidden" || +cs.opacity === 0) return false;
  const r = el.getBoundingClientRect();
  return r.width > 2 && r.height > 2;
};
const pick = sels => { for (const s of sels) { const el = document.querySelector(s); if (el && vis(el)) return el; } return null; };
const noMotion = () => { const R = document.documentElement; return R.dataset.motion === "off" || R.dataset.xo === "on" || matchMedia("(prefers-reduced-motion: reduce)").matches; };

let cur = -1, el = null, timer = 0;

/* ---------- tạm tắt hiệu ứng "dừng thời gian" (đồng hồ lúc mất focus) khi đang chỉ dẫn ---------- */
let clkTour = 0, clkWelcome = 0, clkPick = 0, clkSaved = null;
function syncClock() {
  const R = document.documentElement, need = clkTour || clkWelcome || clkPick;
  if (need) { if (R.dataset.tstp !== "off") { clkSaved = R.dataset.tstp || ""; R.dataset.tstp = "off"; } }
  else if (clkSaved !== null) { if (clkSaved) R.dataset.tstp = clkSaved; else delete R.dataset.tstp; clkSaved = null; }
}

/* ---------- 1. cửa sổ chào mừng ---------- */
function welcomeBox() {
  let w = $("ecWelcome");
  if (!w) {
    w = document.createElement("div");
    w.className = "modal ecWelcome"; w.id = "ecWelcome";
    w.setAttribute("role", "dialog"); w.setAttribute("aria-modal", "true");
    w.hidden = true;
    document.body.appendChild(w);
  }
  return w;
}
function openWelcome() {
  const t = L(), w = welcomeBox(), lg = LANG();
  const cell = f => '<div class="wcell"><i>' + svg24(IC[f.ic]) + "</i><b>" + esc2(f.t[lg] || f.t.en) + "</b><span>" + esc2(f.d[lg] || f.d.en) + "</span></div>";
  w.innerHTML = '<div class="mcard dcard wc">'
    + '<div class="wchead"><span class="wcava"><img src="img/ava-ec.jpg" alt="Electro Cat" draggable="false"></span>'
    + '<div class="wct"><h2>' + esc2(t.title) + '</h2><p class="mute">' + esc2(t.sub) + '</p></div></div>'
    + '<div class="wcbody">'
    + '<div class="wcleft"><h6>' + esc2(t.sec1) + '</h6><ul class="wlist">' + [t.b1, t.b2, t.b3].map((b, i) => '<li><i>' + (i + 1) + '</i><span>' + T(b) + '</span></li>').join("") + '</ul>'
    + '<div class="wck"><h6>' + esc2(t.sec3) + '</h6><ul class="wkeys">'
    + [["/", t.k1], ["↑ ↓", t.k2], ["← →", t.k3], ["Esc", t.k4]].map(x => "<li><kbd>" + esc2(x[0]) + "</kbd><span>" + esc2(x[1]) + "</span></li>").join("") + '</ul></div></div>'
    + '<div class="wcright"><h6>' + esc2(t.sec2) + '</h6><div class="wgrid">' + FEAT.map(cell).join("") + '</div></div>'
    + '</div>'
    + '<div class="mact"><button type="button" class="btn" data-wlater>' + esc2(t.later) + '</button><button type="button" class="btn pri" data-wgo>' + esc2(t.go) + '</button></div>'
    + '<p class="wnote">' + esc2(t.note) + '</p></div>';
  clkWelcome = 1; syncClock();
  w.hidden = false;
  setTimeout(() => { const b = w.querySelector("[data-wgo]"); if (b) b.focus(); }, 30);
}
function closeWelcome() { const w = $("ecWelcome"); if (w) w.hidden = true; clkWelcome = 0; syncClock(); }

/* ---------- 1c. màn chọn ngôn ngữ trước tab chào mừng ----------
   Nút ở đây mang data-l nên app.js tự gán S.lang + lưu ecLang + render(), theme.js tự đổi font theo tiếng.
   ecLang cũng chính là khoá để chức năng tự tải file mới sau này lấy làm ngôn ngữ mặc định. */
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
  /* mỗi ngôn ngữ tự hiện bằng tên gốc của nó, kèm một cụm từ dịch thật để người dùng nhận ra tiếng mình biết */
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
function openPick() {
  pickLock = 0; paintPick();
  clkPick = 1; syncClock();
  pickBox().hidden = false;
}
function endPick() {
  const p = $("ecPick");
  clearTimeout(pickT); pickT = 0;
  if (!p || p.hidden) return;
  /* chốt ngôn ngữ hiện tại vào ecLang (kể cả khi bấm "Giữ nguyên"): lần sau chạy app khỏi hỏi lại */
  try { if (LANGS[S.lang] && !S.collab) lsSet("ecLang", S.lang); } catch { }
  p.classList.add("out");
  clearTimeout(p._ot);
  p._ot = setTimeout(() => { p.hidden = true; p.classList.remove("out"); }, 200);
  clkPick = 0; syncClock();
  setTimeout(() => { const w = $("ecWelcome"); if (!w || w.hidden) openWelcome(); }, 210);
}

/* ---------- 2. tour spotlight ---------- */
/* câu mẫu cho màn chọn ngôn ngữ: lấy chữ của bước "chọn vùng" theo đúng selector, đừng binding vào chỉ số */
const REGH = (STEPS.find(s => s.sel.includes("#regs")) || STEPS[0]).h;
function ring() {
  let r = $("ecRing");
  if (!r) { r = document.createElement("div"); r.className = "ecRing"; r.id = "ecRing"; r.setAttribute("aria-hidden", "true"); document.body.appendChild(r); }
  return r;
}
function card() {
  let c = $("ecTour");
  if (!c) {
    c = document.createElement("div"); c.className = "ecTour"; c.id = "ecTour";
    c.setAttribute("role", "dialog"); document.body.appendChild(c);
  }
  return c;
}
function live() { return cur >= 0; }
let paused = false, wantNext = false, lastBusy = false, hidModal = false;
/* "app đang mở hộp thoại" = sync / README / đổi tên / tin nhắn — không tính cửa sổ của bản thân tour.
   syncView đứng riêng vì màn tải file giờ phủ kín cửa sổ chứ không còn nằm trong #modal. */
const MODALS = ["modal", "dlg", "news", "upd", "syncView"];
const busy = () => MODALS.some(id => { const m = $(id); return !!m && !m.hidden && vis(m); });
function stepList() { return STEPS.map((s, i) => ({ s, i })).filter(x => pick(x.s.sel) && (!x.s.cond || x.s.cond())); }
/* nhãn của chính thao tác cần làm, lấy từ chữ sẵn có nên tự đổi theo ngôn ngữ đang chọn */
function labelOf(node) {
  if (!node || !node.getAttribute) return "";
  const g = k => (node.getAttribute(k) || "").trim();
  for (const v of [g("title"), g("aria-label"), g("placeholder")]) if (v && v.length < 48) return v;
  const s = (node.textContent || "").trim().replace(/\s+/g, " ");
  return s.length > 1 && s.length < 48 ? s : "";
}
function waitPill() {
  let w = $("ecWait");
  if (!w) {
    w = document.createElement("div"); w.className = "ecWait"; w.id = "ecWait";
    w.setAttribute("role", "status"); document.body.appendChild(w);
  }
  return w;
}
function show(on) {
  fade($("ecRing"), on); fade($("ecTour"), on);
  if (on) fade($("ecWait"), false);
}
/* ẩn/hiện có fade: dùng class .vis rồi mới hidden, nếu hidden ngay thì transition không kịp chạy */
function fade(el, on) {
  if (!el) return;
  if (on) { el.hidden = false; requestAnimationFrame(() => el.classList.add("vis")); return; }
  el.classList.remove("vis"); clearTimeout(el._ft);
  el._ft = setTimeout(() => { if (!el.classList.contains("vis")) el.hidden = true; }, 230);
}

function draw() {
  const t = L(), list = stepList(); if (!list.length) { stop(); return; }
  if (cur >= list.length) cur = list.length - 1;
  const st = list[cur], target = pick(st.s.sel);
  if (!target) return;                       /* app đang vẽ lại danh sách: chờ nhịp sau */
  el = target;
  const chip = st.s.chipSel ? labelOf(document.querySelector(st.s.chipSel)) : "";
  const c = card();
  c.innerHTML = '<div class="tctop"><span>' + esc2(t.of.replace("{a}", cur + 1).replace("{b}", list.length)) + '</span><button type="button" class="tcsk" data-tskip>' + esc2(t.skip) + '</button></div>'
    + '<h3>' + esc2(st.s.h[LANG()] || st.s.h.en || st.s.h.vi) + '</h3>'
    + (chip ? '<div class="tcchip"><span>→</span>' + esc2(chip) + '</div>' : '')
    + '<p>' + esc2(st.s.d[LANG()] || st.s.d.en || st.s.d.vi) + '</p>'
    + '<div class="tcdots">' + list.map((x, k) => '<i class="' + (k === cur ? "on" : k < cur ? "ok" : "") + '"></i>').join("") + '</div>'
    + '<div class="tcact">' + (cur ? '<button type="button" class="btn" data-tprev>' + esc2(t.prev) + '</button>' : '<span></span>')
    + '<button type="button" class="btn pri" data-tnext>' + esc2(cur === list.length - 1 ? t.done : t.next) + '</button></div>';
  /* chữ mới hiện dần thay vì nhảy đột ngột khi thẻ đang bay tới đích kế */
  if (!noMotion()) { c.classList.remove("anim"); void c.offsetWidth; c.classList.add("anim"); }
}
/* ---------- hình học vòng sáng: đo rect thật của đích, trừ zoom của theme ---------- */
/* Theme có đặt zoom trên <html> (cỡ giao diện 90-115%). getBoundingClientRect trả về px đã nhân zoom,
   còn left/top/transform của vòng lại tính theo px chưa nhân -> phải chia lại cho đúng chỗ. */
function zf() {
  const R = document.documentElement, cw = R.clientWidth;
  if (!cw) return 1;
  const f = R.getBoundingClientRect().width / cw;
  return f > 0.2 && f < 5 ? f : 1;
}
function aim() {
  if (!live() || !el || paused) return null;
  /* vong = dung rect that cua phan tu, khong nhich mép, khong cat theo man hinh */
  const f = zf(), b = el.getBoundingClientRect(), W = innerWidth / f, H = innerHeight / f, g = 4, m = 12;
  const x = b.left / f, y = b.top / f, w = b.width / f, h = b.height / f;
  const c = card(), cw = c.offsetWidth || 330, ch = c.offsetHeight || 190, sp = 20;
  const clampX = v => Math.max(m, Math.min(Math.max(m, W - cw - m), v));
  /* dich cao hon man hinh (cot vung dat): tha the card nam ngang phan dang nhin thay, don don la bam chổ, khong nhay xuong day */
  const vt = Math.max(m, y), vb = Math.min(H - m, y + h);
  const cySide = () => Math.max(m, Math.min(Math.max(m, H - ch - m), (vt + vb) / 2 - ch / 2));
  let p;
  if (y + h + g + sp + ch <= H - m) p = [clampX(x), y + h + g + sp];
  else if (y - g - sp - ch >= m) p = [clampX(x), y - g - sp - ch];
  else if (x + w + g + sp + cw <= W - m) p = [x + w + g + sp, cySide()];
  else if (x - g - sp - cw >= m) p = [x - g - sp - cw, cySide()];
  else p = [clampX(x), cySide()];
  return { x: x - g, y: y - g, rw: w + g * 2, rh: h + g * 2, cx: p[0], cy: p[1] };
}
/* ---------- vòng sáng & thẻ: một tween, vòng bay tới đậu xong thẻ mới hiện ---------- */
let raf = 0, geo = null, cgeo = null, A = null, B = null, t0 = 0, dur = 0, cardHold = 0, onLand = null;
/* giữa hai bước thẻ chỉ tắt opacity chứ không hidden: cần nó còn trong DOM để aim() đo được cỡ mà tính chỗ đậu */
function ringShow(on) {
  const r = ring();
  if (on) { r.hidden = false; requestAnimationFrame(() => r.classList.add("vis")); } else r.classList.remove("vis");
}
function cardShow(on) {
  const c = card();
  if (on) { c.hidden = false; requestAnimationFrame(() => c.classList.add("vis")); } else c.classList.remove("vis");
}
function paint(force) {
  const r = ring(), c = card();
  if (r && geo) {
    /* vị trí giữ số lẻ (ở tốc độ thấp làm tròn sẽ thành bậc thang), còn kích thước làm tròn px */
    const x = geo.x.toFixed(2), y = geo.y.toFixed(2), w = Math.round(geo.rw), h = Math.round(geo.rh);
    if (force || x !== r._x || y !== r._y) { r._x = x; r._y = y; r.style.transform = "translate3d(" + x + "px," + y + "px,0)"; }
    if (force || w !== r._w || h !== r._h) { r._w = w; r._h = h; r.style.width = w + "px"; r.style.height = h + "px"; }
  }
  if (c && cgeo && !cardHold) {
    const x = cgeo.x.toFixed(2), y = cgeo.y.toFixed(2);
    if (force || x !== c._x || y !== c._y) { c._x = x; c._y = y; c.style.transform = "translate3d(" + x + "px," + y + "px,0)"; }
  }
}
function stepFn(now) {
  raf = 0;
  if (!live() || paused || !A || !B) { A = null; B = null; return; }
  let k = (now - t0) / dur; if (k > 1) k = 1;
  /* ease-in-out cubic: rời đi và đậu lại đều từ từ. ease-out thuần chạy ở tốc độ gấp 3 lần
     tốc độ trung bình ngay frame đầu tiên -> mắt nhìn thành "giật phát bay đi", đúng cái đang bị than */
  const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
  geo = { x: A.g.x + (B.g.x - A.g.x) * e, y: A.g.y + (B.g.y - A.g.y) * e, rw: A.g.rw + (B.g.rw - A.g.rw) * e, rh: A.g.rh + (B.g.rh - A.g.rh) * e };
  cgeo = { x: A.c.x + (B.c.x - A.c.x) * e, y: A.c.y + (B.c.y - A.c.y) * e };
  paint();
  if (k < 1) { raf = requestAnimationFrame(stepFn); return; }
  A = null; B = null;
  const f = onLand; onLand = null; f && f();
}
function rafOff() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }
/* fly(ms, done): bay tới đích hiện tại. ms = 0 cho bước mới; ms > 0 để bám theo khi trang cuộn. done chạy lúc vòng đã đậu. */
function fly(ms, done) {
  if (!live() || paused) return;
  const t = aim(); if (!t) { done && done(); return; }
  const g = { x: t.x, y: t.y, rw: t.rw, rh: t.rh }, c = { x: t.cx, y: t.cy };
  if (!geo || !cgeo || noMotion()) { geo = g; cgeo = c; A = null; B = null; rafOff(); paint(1); done && done(); return; }
  const d = Math.abs(g.x - geo.x) + Math.abs(g.y - geo.y) + Math.abs(g.rw - geo.rw) + Math.abs(g.rh - geo.rh) + Math.abs(c.x - cgeo.x) + Math.abs(c.y - cgeo.y);
  if (d < 0.7) { if (!raf) { geo = g; cgeo = c; paint(); } done && done(); return; }   /* đã nằm yên ở đích: không vẽ lại */
  if (raf && A && B) {
    B = { g, c };                                        /* đang bay: chỉ sửa đích, giữ nguyên timeline cho khỏi đứt */
    if (!ms) { A = { g: { ...geo }, c: { ...cgeo } }; t0 = performance.now(); dur = Math.min(500, Math.max(260, d * 0.32)); }
    if (done) onLand = done;
    return;
  }
  onLand = done || null;
  A = { g: { ...geo }, c: { ...cgeo } }; B = { g, c };
  t0 = performance.now();
  dur = ms || Math.min(500, Math.max(260, d * 0.32));
  raf = requestAnimationFrame(stepFn);
}
/* vòng đã đậu: đổ chữ mới vào lúc thẻ còn ẩn, đặt thẻ xuống chỗ đậu rồi mới cho hiện */
function settle() {
  cardHold = 0;
  if (!live() || paused) return;
  draw();
  const t = aim();
  if (t) { cgeo = { x: t.cx, y: t.cy }; paint(); }
  cardShow(true);
}
function go(i, instant) {
  const list = stepList();
  if (i < 0 || i >= list.length) { finish(); return; }
  cur = i; paused = false; wantNext = false; lastBusy = busy();
  const st = list[cur]; el = pick(st.s.sel);
  if (!el) { go(i + 1, instant); return; }       /* đích biến mất giữa chừng -> bỏ qua bước */
  clearInterval(timer); timer = setInterval(tick, 220);
  ringShow(true);
  /* cuộn tức thì rồi mới đo: đích đứng yên nên quỹ đạo bay không bị kéo thêm giữa chừng */
  try { el.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "auto" }); } catch { el.scrollIntoView(); }
  if (instant) geo = null;                      /* mở lại sau hộp thoại: vòng nhảy về chỗ, không bay từ vị trí cũ */
  cardHold = instant ? 0 : 1;
  if (!instant) cardShow(false);
  fly(0, settle);
}
/* tour tạm ẩn khi app mở hộp thoại (kho dữ liệu, README, đổi tên...) và chạy tiếp khi hộp thoại đóng */
function pause() {
  if (!live() || paused) return;
  paused = true; show(false); const w = waitPill(); w.textContent = L().wait; fade(w, true);
}
function tick() {
  if (!live()) return;
  if (clkTour) syncClock();                    /* theme có vẽ lại biến thì mình tắt lại */
  const b = busy();
  if (b !== lastBusy) {
    lastBusy = b;
    if (b) { pause(); return; }
    if (wantNext) { wantNext = false; go(cur + 1); return; }
    go(cur, true);                                 /* hộp thoại vừa đóng: đặt vòng tại chỗ rồi mới hiện thẻ */
    return;
  }
  if (paused) return;
  const st = stepList()[cur];
  if (!st || !pick(st.s.sel)) { go(cur + 1); return; }
  fly(200);
}
function start() {
  /* nếu hộp "Chọn thư mục uni" tự mở lúc mới cài thì tạm ẩn: tour sẽ đưa người dùng tới đúng nút đó */
  const mo = $("modal"); hidModal = !!(mo && !mo.hidden); if (hidModal) mo.hidden = true;
  rafOff(); geo = null; cgeo = null; A = null; B = null; cardHold = 0; onLand = null;
  clkTour = 1; syncClock(); cur = 0; go(0); if (busy()) pause();
}
function stop() {
  cur = -1; el = null; paused = false; wantNext = false; lastBusy = false;
  clearInterval(timer); timer = 0;
  rafOff(); geo = null; cgeo = null; A = null; B = null; cardHold = 0; onLand = null;
  clkTour = 0; syncClock();
  ["ecRing", "ecTour", "ecWait"].forEach(id => { const x = $(id); if (x) { x.classList.remove("vis", "anim"); clearTimeout(x._ft); x.hidden = true; } });
  /* tour ket thuc som ma nguoi dung van chua noi duoc thu muc uni -> tra lai hop hoi cua app */
  if (hidModal) {
    hidModal = false;
    try { if (typeof UNI !== "undefined" && UNI && !UNI.exists && typeof openSetup === "function" && !busy()) openSetup(); } catch { }
  }
}
function finish() { const done = cur >= stepList().length - 1; stop(); if (done) { try { lsSet("ecTourDone", 1); } catch { } try { toast && toast(L().endT, false, "ok"); } catch { } } }

/* ---------- 3. nối vào giao diện có sẵn ---------- */
function mountHelp() {
  if ($("ecHelp")) return;
  const fr = document.querySelector(".fright"), vb = $("verBtn"); if (!fr) return;
  const b = document.createElement("button");
  b.type = "button"; b.id = "ecHelp"; b.className = "helpbtn"; b.textContent = "?"; b.title = L().reopen;
  /* nút ? mở lại cửa sổ chào mừng → từ đó bấm "Xem hướng dẫn nhanh", để người dùng xem lại được cả hai */
  b.addEventListener("click", e => { e.stopPropagation(); stop(); openWelcome(); });
  fr.insertBefore(b, vb || fr.firstChild);
}
document.addEventListener("click", e => {
  const b = e.target && e.target.closest ? e.target.closest("[data-wgo],[data-wlater],[data-tnext],[data-tprev],[data-tskip],[data-pkeep],#ecPick [data-l]") : null;
  if (!b) return;
  const d = b.dataset;
  if (d.pkeep !== undefined) { endPick(); return; }
  if (d.l !== undefined) {
    /* app.js đổi S.lang ở document, tức SAU handler capture này -> hoãn một nhịp rồi mới vẽ lại */
    if (pickLock) return;
    pickLock = 1;
    setTimeout(() => {
      paintPick();
      const r = $("ecPick") && $("ecPick").querySelector(".lprow.on");
      if (r) r.classList.add("go");
      pickT = setTimeout(endPick, 700);        /* cho nhìn thấy chữ đổi sang tiếng mới xong hãy sang bước sau */
    }, 0);
    return;
  }
  if (d.wlater !== undefined) { try { lsSet("ecWelcome", 1); } catch { } closeWelcome(); return; }
  if (d.wgo !== undefined) { try { lsSet("ecWelcome", 1); } catch { } closeWelcome(); start(); return; }
  if (d.tskip !== undefined) { stop(); return; }
  if (d.tprev !== undefined) { go(cur - 1); return; }
  if (d.tnext !== undefined) { go(cur + 1); return; }
}, true);
/* bấm vào đúng nút được khoanh: chờ app phản ứng rồi mới quyết định sang bước hay chờ hộp thoại */
document.addEventListener("click", e => {
  if (!live() || paused || !el) return;
  if (el === e.target || el.contains(e.target)) {
    wantNext = true;
    setTimeout(() => { if (!live() || !wantNext) return; if (busy()) pause(); else { wantNext = false; go(cur + 1); } }, 550);
  }
}, true);
document.addEventListener("keydown", e => {
  if (e.key !== "Escape") return;
  const pk = $("ecPick");
  /* đang chọn ngôn ngữ: Escape = giữ nguyên ngôn ngữ app đang dùng, khỏi kẹt ở màn đầu tiên */
  if (pk && !pk.hidden) { endPick(); e.stopPropagation(); return; }
  const w = $("ecWelcome");
  /* dang cho hop thoai cua app: de Escape cua app dong hop thoai, tour khong xen vao */
  if (live() && !paused) { stop(); e.stopPropagation(); }
  else if (!live() && w && !w.hidden) { try { lsSet("ecWelcome", 1); } catch { } closeWelcome(); }
}, true);
addEventListener("resize", () => fly(180));
addEventListener("scroll", () => fly(150), true);
/* đổi ngôn ngữ giữa chừng: vẽ lại toàn bộ chữ của tour */
new MutationObserver(() => {
  const hb = $("ecHelp"); if (hb) hb.title = L().reopen;
  const pk = $("ecPick"); if (pk && !pk.hidden) paintPick();
  const w = $("ecWelcome"); if (w && !w.hidden) openWelcome();
  if (paused) { waitPill().textContent = L().wait; return; }
  /* đang bay thì để settle() tự đổ chữ sau khi đậu, khỏi thấy chữ đổi giữa chừng */
  if (live() && !cardHold) { draw(); fly(220); }
}).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

/* ---------- 4. chạy ---------- */
const boot = () => {
  mountHelp();
  let seen = 0, saved = null;
  try { seen = lsGet("ecWelcome", 0); saved = lsGet("ecLang", null); } catch { seen = 1; }
  if (seen) return;
  setTimeout(() => {
    if ($("ecWelcome") && !$("ecWelcome").hidden) return;
    /* bản collab khoá cứng tiếng Việt nên khỏi hỏi; cũng khỏi hỏi nếu trước đó người dùng từng tự chọn */
    if (!saved && !S.collab && LANGS[S.lang]) { openPick(); return; }
    openWelcome();
  }, 1100);
};
if (document.readyState === "complete") boot();
else addEventListener("load", () => setTimeout(boot, 120));
})();
