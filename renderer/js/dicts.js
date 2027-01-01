/* ============ CẤU HÌNH - chỉnh phần này theo file của bạn ============
   Cấu trúc thư mục:  <id vùng đất>/<mã ngôn ngữ>/<tong|le|cu>/<tên file>  (riêng mục TeleportOculi: TeleportOculi/<tele|oculi>/<tên file>)  (id là phần tử đầu của mỗi dòng REGIONS)
   Ví dụ: Liyue/vi/le/ruong.json
   Mỗi file: { name: "Tên hiển thị", file: "tên-file.json", points: số điểm }
   Mỗi file có thể có thêm langs:["vi","en"] để báo ngôn ngữ nào đã có (mặc định 4 thứ tiếng). */
const REGIONS = [
  ["Mondstadt", "Mondstadt", "Mondstadt", "Мондштадт", "Mondstadt", "蒙德", "モンド"],
  ["Liyue", "Liyue", "Liyue", "Ли Юэ", "Liyue", "璃月", "璃月"],
  ["Inazuma", "Inazuma", "Inazuma", "Инадзума", "Inazuma", "稻妻", "稲妻"],
  ["Sumeru", "Sumeru", "Sumeru", "Сумеру", "Sumeru", "须弥", "スメール"],
  ["Fontaine", "Fontaine", "Fontaine", "Фонтейн", "Fontaine", "枫丹", "フォンテーヌ"],
  ["Natlan", "Natlan", "Natlan", "Натлан", "Natlan", "纳塔", "ナタ"],
  ["NodKrai", "Nod-Krai", "Nod-Krai", "Нод-Край", "Nod-Krai", "挪德卡莱", "ナド・クライ"],
  ["Snezhnaya", "Snezhnaya", "Snezhnaya", "Снежная", "Snezhnaya", "至冬", "スネージナヤ"],
  ["Dragonspine", "Dragonspine", "Dragonspine", "Драконий хребет", "Dragonspine", "龙脊雪山", "ドラゴンスパイン"],
  ["WindrestPeak", "Núi Gió Lặng", "Windrest Peak", "Пик ветров", "Pico do Repouso do Vento", "风息山", "風止みの山"],
  ["Enkanomiya", "Enkanomiya", "Enkanomiya", "Энканомия", "Enkanomiya", "渊下宫", "淵下宮"],
  ["Chasm", "Vực Đá Sâu - Khu Mỏ Ngầm (Trên và Dưới)", "The Chasm: Underground Mines (Upper & Lower)", "Разлом: Подземные шахты (верх и низ)", "Despenhadeiro: Minas Subterrâneas (Superior e Inferior)", "层岩巨渊·地下矿区（上层与下层）", "層岩巨淵・地下鉱区（上層・下層）"],
  ["ChenyuVale", "Trầm Ngọc Cốc", "Chenyu Vale", "Долина Чэньюй", "Vale Chenyu", "沉玉谷", "沈玉の谷"],
  ["SeaOfBygoneEras", "Biển Kỷ Nguyên Cũ", "Sea of Bygone Eras", "Море древности", "Mar das Eras Passadas", "旧日之海", "往日の海"],
  ["AncientSacredMountain", "Núi Thánh Viễn Cổ", "Ancient Sacred Mountain", "Древняя Священная Гора", "Montanha Sagrada Ancestral", "远古圣山", "古の聖山"],
  ["TempleOfSpace", "Thần Điện Không Gian", "Temple of Space", "Храм Пространства", "Templo do Espaço", "空之神殿", "空間の神殿"],
  ["FrostMoon", "Sương Nguyệt", "Frost Moon", "Морозная Луна", "Lua Gélida", "霜月", "霜月"]
].map(([id,vi,en,ru,pt,zh,ja])=>({id,n:{vi,en,ru,pt,zh,ja}}));
/* Mục lớn riêng, cùng cấp với "Vùng đất" (mã thư mục: TeleportOculi) */
const SPECIAL = {"id": "TeleportOculi", "n": {"vi": "Điểm Tele Và Thần Đồng", "en": "Teleport Waypoints & Oculi", "ru": "Точки Телепорта И Окулусы", "pt": "Pontos De Teleporte E Oculi", "zh": "传送锚点与神瞳", "ja": "ワープポイントと神の瞳"}};
/* Mục lớn thứ ba, nằm dưới Frost Moon: Other (mã thư mục: Other). Mora, nguyên liệu, boss, rương all region, v.v. */
const OTHER = {"id": "Other", "n": {"vi": "Mục Khác", "en": "Other Categories", "ru": "Другое", "pt": "Outros", "zh": "其他分类", "ja": "その他"}};
/* Mục lớn thứ hai, nằm dưới cùng (mã thư mục: Unofficial). Chia theo vùng đất + "Other", người dùng tự phân loại */
const UNOFFICIAL = {"id": "Unofficial", "n": {"vi": "File Không Chính Thức", "en": "Unofficial Files", "ru": "Неофициальные Файлы", "pt": "Arquivos Não Oficiais", "zh": "非官方文件", "ja": "非公式ファイル"}};

/* Tab riêng của từng vùng đất (khóa "Vùng|loại"). Các vùng phụ không có Thần Đồng đổi tên tab oculi theo vật phẩm thu thập chính thức (giữ nguyên thư mục oculi);
   Snezhnaya: thêm tab wingdrop (Giọt Cảnh Ánh Sinh); Sumeru: thêm tab plume (Tịnh Quang Vũ). */
const REGION_KIND_TITLES = {
  vi: { "Dragonspine|oculi": "Mã Não Đỏ Thẫm", "Chasm|oculi": "Lưu Minh Tinh Thạch", "Enkanomiya|oculi": "Ấn Khóa", "ChenyuVale|oculi": "Cá Chép Thương Linh", "TempleOfSpace|oculi": "Khối Ký Ức", "Snezhnaya|wingdrop": "Giọt Cảnh Ánh Sinh", "Sumeru|plume": "Tịnh Quang Vũ" },
  en: { "Dragonspine|oculi": "Crimson Agate", "Chasm|oculi": "Lumenspar", "Enkanomiya|oculi": "Key Sigil", "ChenyuVale|oculi": "Spirit Carp", "TempleOfSpace|oculi": "Mnemonic Cluster", "Snezhnaya|wingdrop": "Shadow Wingdrops", "Sumeru|plume": "Plume of Purifying Light" },
  ru: { "Dragonspine|oculi": "Багровый агат", "Chasm|oculi": "Светоносный кристалл", "Enkanomiya|oculi": "Знак-ключ", "ChenyuVale|oculi": "Духовный карп", "TempleOfSpace|oculi": "Мнемонический кластер", "Snezhnaya|wingdrop": "Тенекрылая капля", "Sumeru|plume": "Оперенье очищающего света" },
  pt: { "Dragonspine|oculi": "Calcedônia Carmesim", "Chasm|oculi": "Espato Lúmen", "Enkanomiya|oculi": "Padrão de Chave", "ChenyuVale|oculi": "Carpa Espiritual", "TempleOfSpace|oculi": "Conjunto Mnemônico", "Snezhnaya|wingdrop": "Gota de Asas Sombrias", "Sumeru|plume": "Plumas da Luz Purificadora" },
  zh: { "Dragonspine|oculi": "绯红玉髓", "Chasm|oculi": "流明晶石", "Enkanomiya|oculi": "键纹", "ChenyuVale|oculi": "苍灵鲤", "TempleOfSpace|oculi": "技忆团块", "Snezhnaya|wingdrop": "影生翼滴", "Sumeru|plume": "净光翎" },
  ja: { "Dragonspine|oculi": "緋紅玉髄", "Chasm|oculi": "流明晶石", "Enkanomiya|oculi": "鍵紋", "ChenyuVale|oculi": "蒼霊の鯉", "TempleOfSpace|oculi": "メモリークラスター", "Snezhnaya|wingdrop": "翼影の雫", "Sumeru|plume": "浄光の羽根" },
};
const OTHER_DEFAULT_KINDS = ["tele", "oculi", "mora", "material", "fishing", "reroll", "misc"];
const OTHER_TITLES = {
  vi: { tele: "Điểm Tele", oculi: "Oculus Tổng", mora: "Mora", material: "Nguyên Liệu", fishing: "Câu Cá", reroll: "Reroll", misc: "Linh Tinh" },
  en: { tele: "All Teleports", oculi: "All Oculi", mora: "Mora", material: "Materials", fishing: "Fishing", reroll: "Reroll", misc: "Misc" },
  ru: { tele: "Все телепорты", oculi: "Все окулусы", mora: "Мора", material: "Материалы", fishing: "Рыбалка", reroll: "Реролл", misc: "Разное" },
  pt: { tele: "Todos os Teleportes", oculi: "Todos os Oculi", mora: "Mora", material: "Materiais", fishing: "Pesca", reroll: "Reroll", misc: "Diversos" },
  zh: { tele: "全部传送点", oculi: "全部神瞳", mora: "摩拉", material: "材料", fishing: "钓鱼", reroll: "刷初始", misc: "杂项" },
  ja: { tele: "全ワープポイント", oculi: "全神の瞳", mora: "モラ", material: "素材", fishing: "釣り", reroll: "リセマラ", misc: "その他" },
};
const PACKAGE_ICON = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>';
const LANGS = {vi:"Tiếng Việt", en:"English", ru:"Русский", pt:"Português", zh:"简体中文", ja:"日本語"};
const DATA = {};   // dữ liệu thật lấy từ thư mục data qua API.scan(); chỉ dùng để khai báo tên hiển thị riêng nếu cần
/* ====================================================================== */

const UI = {
  vi:{"use": "Dùng", "uniTitle": "Chọn thư mục uni", "uniDesc": "Mỗi lần bấm Dùng, launcher sẽ thay waypoint trong thư mục này bằng file bạn chọn. Bản cũ được sao lưu tự động.", "found": "Tìm thấy trên máy", "uniNone": "Không tự tìm thấy, hãy chọn thủ công.", "browse": "Chọn thư mục khác…", "has": "đã có", "noHas": "chưa có", "save": "Xong", "later": "Để sau", "cur": "Đang chọn", "uniOn": "Đang dùng", "uniAuto": "App tự tìm thấy {d} trên máy bạn - bấm Xong là dùng được, không cần chọn lại.", "saved": "Đã lưu thư mục uni", "used": "Đã dùng", "undo": "Hoàn tác", "undone": "Đã hoàn tác", regions:"VÙNG ĐẤT", tong:"File tổng", le:"File chia lẻ", tele:"Điểm tele", oculi:"Thần đồng", mora:"Rương Mora", files:"file", view:"Xem", dl:"Tải xuống", pts:"điểm", folder:"Thư mục", all:"điểm tổng", none:"Chưa có file nào trong mục này."},
  en:{"use": "Use", "uniTitle": "Choose the uni folder", "uniDesc": "Each time you press Use, the launcher replaces the waypoints in this folder with the selected file. The old one is backed up automatically.", "found": "Found on this PC", "uniNone": "Not found automatically, please choose manually.", "browse": "Choose another folder…", "has": "has", "noHas": "missing", "save": "Done", "later": "Later", "cur": "Selected", "uniOn": "In use", "uniAuto": "The app found {d} on this PC by itself - press Done and you're set.", "saved": "Uni folder saved", "used": "Applied", "undo": "Undo", "undone": "Undone", regions:"REGIONS", tong:"Master files", le:"Split files", tele:"Teleport", oculi:"Oculi", mora:"Mora Chests", files:"files", view:"View", dl:"Download", pts:"points", folder:"Folder", all:"total points", none:"No files in this section yet."},
  ru:{"use": "Применить", "uniTitle": "Выберите папку uni", "uniDesc": "При каждом нажатии «Применить» лаунчер заменяет вэйпоинты в этой папке выбранным файлом. Старый файл автоматически сохраняется в резервную копию.", "found": "Найдено на этом ПК", "uniNone": "Автоматически не найдено, выберите вручную.", "browse": "Выбрать другую папку…", "has": "есть", "noHas": "нет", "save": "Готово", "later": "Позже", "cur": "Выбрано", "uniOn": "Используется", "uniAuto": "Приложение само нашло {d} на этом ПК - нажмите «Готово», и можно работать.", "saved": "Папка uni сохранена", "used": "Применено", "undo": "Отменить", "undone": "Отменено", regions:"РЕГИОНЫ", tong:"Общие файлы", le:"Отдельные файлы", tele:"Телепорт", oculi:"Очи", mora:"Ящики Моры", files:"файлов", view:"Открыть", dl:"Скачать", pts:"точек", folder:"Папка", all:"всего точек", none:"В этом разделе пока нет файлов."},
  pt:{"use": "Usar", "uniTitle": "Escolha a pasta uni", "uniDesc": "Cada vez que você clicar em Usar, o launcher substitui os waypoints desta pasta pelo arquivo escolhido. O antigo é salvo em backup automaticamente.", "found": "Encontradas neste PC", "uniNone": "Não encontrada automaticamente, escolha manualmente.", "browse": "Escolher outra pasta…", "has": "tem", "noHas": "sem", "save": "Concluir", "later": "Depois", "cur": "Selecionada", "uniOn": "Em uso", "uniAuto": "O app achou {d} sozinho neste PC - é só clicar em Concluir.", "saved": "Pasta uni salva", "used": "Aplicado", "undo": "Desfazer", "undone": "Desfeito", regions:"REGIÕES", tong:"Arquivos gerais", le:"Arquivos separados", tele:"Teleporte", oculi:"Olhos", mora:"Baús de Mora", files:"arquivos", view:"Ver", dl:"Baixar", pts:"pontos", folder:"Pasta", all:"pontos no total", none:"Ainda não há arquivos nesta seção."},
  zh:{"use": "使用", "uniTitle": "选择 uni 文件夹", "uniDesc": "每次点击“使用”时，启动器会将该文件夹中的路径点替换为所选文件。旧文件会自动备份。", "found": "在此电脑上找到", "uniNone": "未能自动找到，请手动选择。", "browse": "选择其他文件夹…", "has": "已有", "noHas": "缺少", "save": "完成", "later": "稍后", "cur": "已选择", "uniOn": "使用中", "uniAuto": "应用已在这台电脑上自动找到 {d}，点击“完成”即可使用。", "saved": "已保存 uni 文件夹", "used": "已应用", "undo": "撤销", "undone": "已撤销", regions:"地区", tong:"整合文件", le:"分类文件", tele:"传送锚点", oculi:"神瞳", mora:"摩拉宝箱", files:"个文件", view:"查看", dl:"下载", pts:"个点位", folder:"文件夹", all:"总点位", none:"此分类暂无文件。"},
  ja:{"use": "使用", "uniTitle": "uni フォルダを選択", "uniDesc": "「使用」を押すたびに、このフォルダ内のウェイポイントが選択したファイルに置き換わります。古いファイルは自動バックアップされます。", "found": "PC上で見つかりました", "uniNone": "自動で見つかりませんでした。手動で選択してください。", "browse": "別のフォルダを選択…", "has": "あり", "noHas": "なし", "save": "完了", "later": "後で", "cur": "選択中", "uniOn": "使用中", "uniAuto": "アプリがこのPCから {d} を自動で見つけました。「完了」を押せばそのまま使えます。", "saved": "uni フォルダを保存しました", "used": "適用しました", "undo": "元に戻す", "undone": "元に戻しました", regions:"地域", tong:"統合ファイル", le:"分割ファイル", tele:"ワープポイント", oculi:"神の目", mora:"モラ宝箱", files:"件", view:"表示", dl:"ダウンロード", pts:"ポイント", folder:"フォルダ", all:"合計ポイント", none:"このセクションにはまだファイルがありません。"},
};
const EXTRA = {
  vi:{dropHint:"Mẹo: kéo thả file .json vào launcher để thêm hoặc cập nhật.", drop:"Thả file vào", added:"Đã thêm", updated:"Đã cập nhật", failed:"Lỗi (file không hợp lệ?)"},
  en:{dropHint:"Tip: drag & drop .json files onto the launcher to add or update them.", drop:"Drop files into", added:"Added", updated:"Updated", failed:"Failed (invalid file?)"},
  ru:{dropHint:"Совет: перетащите .json файлы в лаунчер, чтобы добавить или обновить их.", drop:"Отпустите файлы в", added:"Добавлено", updated:"Обновлено", failed:"Ошибка (неверный файл?)"},
  pt:{dropHint:"Dica: arraste e solte arquivos .json no launcher para adicionar ou atualizar.", drop:"Solte os arquivos em", added:"Adicionado", updated:"Atualizado", failed:"Falhou (arquivo inválido?)"},
  zh:{dropHint:"提示：将 .json 文件拖放到启动器即可添加或更新。", drop:"将文件拖放到", added:"已添加", updated:"已更新", failed:"失败（文件无效？）"},
  ja:{dropHint:"ヒント：.json ファイルをランチャーにドラッグ＆ドロップして追加・更新できます。", drop:"ファイルをドロップ：", added:"追加済み", updated:"更新済み", failed:"失敗（無効なファイル？）"},
};
for(const k in EXTRA) Object.assign(UI[k],EXTRA[k]);
/* Loại file mới (cu = file cũ; tele/oculi = mục Điểm tele & thần đồng) + thông báo khi thả file .zip */
const EXTRA2 = {
  vi:{cu:"File cũ", 
    dropHint:"Mẹo: kéo thả file .zip để tự giải nén và xếp đúng vùng / ngôn ngữ / loại theo tên file. File .json thả vào mục đang mở.",
    dropAuto:"Thả file .zip để tự động phân loại", dropLoose:"File .json sẽ vào",
    zipErr:{region:"không nhận ra vùng đất trong tên file", lang:"không nhận ra ngôn ngữ trong tên file", ambiguous:"tên file vừa có tele vừa có thần đồng", empty:"không có file .json nào bên trong", bad:"file zip bị hỏng", encrypted:"zip có mật khẩu", toobig:"file quá lớn", zip64:"zip64 chưa được hỗ trợ", method:"kiểu nén chưa được hỗ trợ"}, bundleInner:"gói con bên trong"},
  en:{cu:"Legacy files", 
    dropHint:"Tip: drop .zip files to extract and sort them by region / language / type from the file name. Loose .json files go to the open section.",
    dropAuto:"Drop .zip files to sort them automatically", dropLoose:"Loose .json files go to",
    zipErr:{region:"region not recognised in the file name", lang:"language not recognised in the file name", ambiguous:"name mentions both teleport and oculi", empty:"no .json files inside", bad:"corrupted zip", encrypted:"password-protected zip", toobig:"file too large", zip64:"zip64 not supported", method:"compression method not supported"}, bundleInner:"inner packs"},
  ru:{cu:"Старые файлы", 
    dropHint:"Совет: перетащите .zip, чтобы распаковать и разложить файлы по региону / языку / типу из имени файла. Отдельные .json попадут в открытый раздел.",
    dropAuto:"Отпустите .zip для автоматической сортировки", dropLoose:"Отдельные .json попадут в",
    zipErr:{region:"регион не распознан в имени файла", lang:"язык не распознан в имени файла", ambiguous:"в имени и телепорты, и окулусы", empty:"внутри нет файлов .json", bad:"zip повреждён", encrypted:"zip защищён паролем", toobig:"файл слишком большой", zip64:"zip64 не поддерживается", method:"метод сжатия не поддерживается"}, bundleInner:"вложенных паков"},
  pt:{cu:"Arquivos antigos", 
    dropHint:"Dica: solte arquivos .zip para extrair e organizar por região / idioma / tipo pelo nome do arquivo. Arquivos .json soltos vão para a seção aberta.",
    dropAuto:"Solte arquivos .zip para organizar automaticamente", dropLoose:"Arquivos .json soltos vão para",
    zipErr:{region:"região não reconhecida no nome do arquivo", lang:"idioma não reconhecido no nome do arquivo", ambiguous:"o nome cita teleporte e oculi", empty:"nenhum arquivo .json dentro", bad:"zip corrompido", encrypted:"zip com senha", toobig:"arquivo grande demais", zip64:"zip64 não suportado", method:"método de compressão não suportado"}, bundleInner:"pacotes internos"},
  zh:{cu:"旧版文件", 
    dropHint:"提示：拖放 .zip 文件将按文件名自动解压并归类到对应地区/语言/类型；散装 .json 文件会放入当前打开的分类。",
    dropAuto:"拖放 .zip 文件以自动分类", dropLoose:".json 文件将放入",
    zipErr:{region:"文件名中无法识别地区", lang:"文件名中无法识别语言", ambiguous:"文件名同时包含传送与神瞳", empty:"压缩包内没有 .json 文件", bad:"zip 文件已损坏", encrypted:"zip 受密码保护", toobig:"文件过大", zip64:"暂不支持 zip64", method:"不支持的压缩方式"}, bundleInner:"个内部数据包"},
  ja:{cu:"旧ファイル", 
    dropHint:"ヒント：.zip をドロップするとファイル名から地域・言語・種類を自動判別して展開します。単体の .json は開いているセクションに入ります。",
    dropAuto:".zip をドロップして自動分類", dropLoose:".json の保存先：",
    zipErr:{region:"ファイル名から地域を判別できません", lang:"ファイル名から言語を判別できません", ambiguous:"ワープと神の瞳の両方が含まれています", empty:"中に .json ファイルがありません", bad:"zip が破損しています", encrypted:"パスワード付き zip です", toobig:"ファイルが大きすぎます", zip64:"zip64 は未対応です", method:"未対応の圧縮方式です"}, bundleInner:"個の同梱パック"},
};
for(const k in EXTRA2) Object.assign(UI[k],EXTRA2[k]);
const EXTRA4 = {
  vi:{other:"Khác", rename:"Đổi tên", renameTitle:"Đổi tên hiển thị", renameHint:"Chỉ đổi tên hiển thị trong app. File thật trên máy không bị đổi tên hay thay đổi gì.", renameOrig:"Tên gốc", renameNew:"Tên mới", renameReset:"Đặt lại tên gốc", cancel:"Hủy", rnSave:"Lưu", renamed:"Đã đổi tên hiển thị",
    unoffHint:"File không chính thức do bạn tự phân loại: mở tab vùng đất tương ứng (hoặc “Khác”) rồi thả file bất kỳ (.json, .zip, ảnh, văn bản…) vào đó - mục này không lọc loại file. Zip đặt tên theo chuẩn chính thức sẽ tự chuyển sang mục chính thức.", dropManual:"Thả file vào tab đang mở"},
  en:{other:"Other", rename:"Rename", renameTitle:"Change display name", renameHint:"Only changes the name shown in the app. The real file on your PC is not renamed or modified.", renameOrig:"Original name", renameNew:"New name", renameReset:"Reset to original", cancel:"Cancel", rnSave:"Save", renamed:"Display name changed",
    unoffHint:"You sort unofficial files yourself: open the matching region tab (or “Other”), then drop any kind of file (.json, .zip, images, text…) there - this section does not filter file types. Zips named in the official format are moved to the official section automatically.", dropManual:"Drop files into the open tab"},
  ru:{other:"Прочее", rename:"Переименовать", renameTitle:"Изменить отображаемое имя", renameHint:"Меняется только имя в приложении. Сам файл на компьютере не переименовывается и не изменяется.", renameOrig:"Исходное имя", renameNew:"Новое имя", renameReset:"Вернуть исходное", cancel:"Отмена", rnSave:"Сохранить", renamed:"Имя изменено",
    unoffHint:"Неофициальные файлы вы сортируете сами: откройте вкладку нужного региона (или «Прочее») и перетащите туда файлы любого типа (.json, .zip, изображения, текст…) - этот раздел не фильтрует типы файлов. Zip с официальным именем автоматически переносятся в официальный раздел.", dropManual:"Отпустите файлы в открытую вкладку"},
  pt:{other:"Outros", rename:"Renomear", renameTitle:"Alterar nome de exibição", renameHint:"Altera apenas o nome mostrado no app. O arquivo real no seu PC não é renomeado nem modificado.", renameOrig:"Nome original", renameNew:"Novo nome", renameReset:"Restaurar original", cancel:"Cancelar", rnSave:"Salvar", renamed:"Nome de exibição alterado",
    unoffHint:"Você mesmo organiza os arquivos não oficiais: abra a aba da região (ou “Outros”) e solte qualquer tipo de arquivo (.json, .zip, imagens, texto…) - esta seção não filtra tipos de arquivo. Zips com nome no padrão oficial são movidos automaticamente para a seção oficial.", dropManual:"Solte os arquivos na aba aberta"},
  zh:{other:"其他", rename:"重命名", renameTitle:"修改显示名称", renameHint:"仅更改应用内显示的名称，电脑上的实际文件不会被重命名或修改。", renameOrig:"原名称", renameNew:"新名称", renameReset:"恢复原名称", cancel:"取消", rnSave:"保存", renamed:"已修改显示名称",
    unoffHint:"非官方文件由您自行分类：打开对应地区标签页（或“其他”）并拖入任意文件（.json、.zip、图片、文本等）即可。按官方命名规范的 zip 会自动移至官方分类。", dropManual:"将文件拖放到当前标签页"},
  ja:{other:"その他", rename:"名前変更", renameTitle:"表示名を変更", renameHint:"アプリ内の表示名のみ変更されます。PC上の実際のファイル名や内容は変更されません。", renameOrig:"元の名前", renameNew:"新しい名前", renameReset:"元の名前に戻す", cancel:"キャンセル", rnSave:"保存", renamed:"表示名を変更しました",
    unoffHint:"非公式ファイルは自分で分類します：該当地域のタブ（または「その他」）を開き、任意のファイル（.json、.zip、画像、テキストなど）をドロップしてください。公式形式名の zip は自動で公式セクションへ移動します。", dropManual:"開いているタブにファイルをドロップ"},
};
for(const k in EXTRA4) Object.assign(UI[k],EXTRA4[k]);
const EXTRA3 = {
  vi:{del:"Xóa", delAll:"Xóa tất cả", confirmOne:"Xóa “{n}”?\nFile sẽ được chuyển vào Thùng rác.", confirmAll:"Xóa tất cả {c} file trong mục này?\nCác file sẽ được chuyển vào Thùng rác.", deleted:"Đã xóa", delFail:"Không xóa được"},
  en:{del:"Delete", delAll:"Delete all", confirmOne:"Delete “{n}”?\nThe file will be moved to the Recycle Bin.", confirmAll:"Delete all {c} files in this section?\nThey will be moved to the Recycle Bin.", deleted:"Deleted", delFail:"Could not delete"},
  ru:{del:"Удалить", delAll:"Удалить все", confirmOne:"Удалить «{n}»?\nФайл будет перемещён в Корзину.", confirmAll:"Удалить все файлы ({c}) в этом разделе?\nОни будут перемещены в Корзину.", deleted:"Удалено", delFail:"Не удалось удалить"},
  pt:{del:"Excluir", delAll:"Excluir tudo", confirmOne:"Excluir “{n}”?\nO arquivo será movido para a Lixeira.", confirmAll:"Excluir todos os {c} arquivos desta seção?\nEles serão movidos para a Lixeira.", deleted:"Excluído", delFail:"Não foi possível excluir"},
  zh:{del:"删除", delAll:"全部删除", confirmOne:"删除“{n}”？\n文件将被移至回收站。", confirmAll:"删除此分类中的全部 {c} 个文件？\n文件将被移至回收站。", deleted:"已删除", delFail:"无法删除"},
  ja:{del:"削除", delAll:"すべて削除", confirmOne:"「{n}」を削除しますか？\nファイルはごみ箱に移動されます。", confirmAll:"このセクション内の {c} 件のファイルをすべて削除しますか？\nファイルはごみ箱に移動されます。", deleted:"削除しました", delFail:"削除できませんでした"},
};
for(const k in EXTRA3) Object.assign(UI[k],EXTRA3[k]);
const EXTRAAU = {
  vi:{auDl:"Đang tải bản mới",auReadyT:"ElectroCat {v} đã sẵn sàng",auReadyD:"Khởi động lại để dùng bản mới. Chọn “Để sau” thì app sẽ tự cập nhật khi bạn tắt app.",auNow:"Khởi động lại ngay",auLater:"Để sau",auPill:"Bản {v} sẵn sàng · Khởi động lại",auLaterToast:"Ok, app sẽ tự cập nhật khi bạn tắt.",auRestarting:"Đang khởi động lại…"},
  en:{auDl:"Downloading update",auReadyT:"ElectroCat {v} is ready",auReadyD:"Restart to use the new version. Choose “Later” and the app will update when you close it.",auNow:"Restart now",auLater:"Later",auPill:"Version {v} ready · Restart",auLaterToast:"OK, the app will update when you close it.",auRestarting:"Restarting…"},
  ru:{auDl:"Загрузка обновления",auReadyT:"ElectroCat {v} готов",auReadyD:"Перезапустите, чтобы использовать новую версию. Если выбрать «Позже», приложение обновится при закрытии.",auNow:"Перезапустить",auLater:"Позже",auPill:"Версия {v} готова · Перезапуск",auLaterToast:"Хорошо, приложение обновится при закрытии.",auRestarting:"Перезапуск…"},
  pt:{auDl:"Baixando atualização",auReadyT:"ElectroCat {v} está pronto",auReadyD:"Reinicie para usar a nova versão. Se escolher “Depois”, o app atualiza ao ser fechado.",auNow:"Reiniciar agora",auLater:"Depois",auPill:"Versão {v} pronta · Reiniciar",auLaterToast:"Ok, o app atualiza quando for fechado.",auRestarting:"Reiniciando…"},
  zh:{auDl:"正在下载更新",auReadyT:"ElectroCat {v} 已就绪",auReadyD:"重启即可使用新版本。选择“稍后”将在关闭应用时自动更新。",auNow:"立即重启",auLater:"稍后",auPill:"版本 {v} 已就绪 · 重启",auLaterToast:"好的，关闭应用时将自动更新。",auRestarting:"正在重启…"},
  ja:{auDl:"アップデートをダウンロード中",auReadyT:"ElectroCat {v} の準備ができました",auReadyD:"再起動して新バージョンを使用します。「後で」を選ぶと終了時に自動更新されます。",auNow:"今すぐ再起動",auLater:"後で",auPill:"バージョン {v} 準備完了 · 再起動",auLaterToast:"了解しました。終了時に自動更新します。",auRestarting:"再起動中…"},
};
for(const k in EXTRAAU) Object.assign(UI[k],EXTRAAU[k]);
const EXTRA5 = {
  vi:{move:"Di chuyển", moveTitle:"Di chuyển file", moveHint:"Chọn tab muốn chuyển “{n}” tới:", moved:"Đã di chuyển", moveExists:"Đã có file cùng tên ở tab đích, bỏ qua", moveFail:"Không di chuyển được"},
  en:{move:"Move", moveTitle:"Move file", moveHint:"Choose the tab to move “{n}” to:", moved:"Moved", moveExists:"A file with the same name already exists in the target tab, skipped", moveFail:"Could not move"},
  ru:{move:"Переместить", moveTitle:"Переместить файл", moveHint:"Выберите вкладку, куда переместить «{n}»:", moved:"Перемещено", moveExists:"В целевой вкладке уже есть файл с таким именем, пропущено", moveFail:"Не удалось переместить"},
  pt:{move:"Mover", moveTitle:"Mover arquivo", moveHint:"Escolha a aba para mover “{n}”:", moved:"Movido", moveExists:"Já existe um arquivo com o mesmo nome na aba de destino, ignorado", moveFail:"Não foi possível mover"},
  zh:{move:"移动", moveTitle:"移动文件", moveHint:"选择要将“{n}”移至的标签页：", moved:"已移动", moveExists:"目标标签页中已存在同名文件，已跳过", moveFail:"无法移动"},
  ja:{move:"移動", moveTitle:"ファイルを移動", moveHint:"「{n}」の移動先タブを選択：", moved:"移動しました", moveExists:"移動先に同名ファイルが既に存在するためスキップしました", moveFail:"移動できませんでした"},
};
for(const k in EXTRA5) Object.assign(UI[k],EXTRA5[k]);
const EXTRA7 = {
  vi:{official:"Chính thức", selfSort:"Tự Bạn Phân Loại", selfAdded:"Tự thêm"},
  en:{official:"Official", selfSort:"You Sort It Yourself", selfAdded:"Self-added"},
  ru:{official:"Официальные", selfSort:"Сортируете Сами", selfAdded:"Свои файлы"},
  pt:{official:"Oficial", selfSort:"Você Organiza", selfAdded:"Próprios"},
  zh:{official:"官方", selfSort:"自行分类", selfAdded:"自行添加"},
  ja:{official:"公式", selfSort:"手動分類", selfAdded:"手動追加"},
};
for(const k in EXTRA7) Object.assign(UI[k],EXTRA7[k]);
/* Bản collab (Electro Cat × Gachatool.com): chỉ lộ ra khi bật bằng nút ẩn ở Snezhnaya.
   gErr: mã lỗi của gacha.js -> câu giải thích khi ném pack thô vào Data-Collab. */
const EXTRACOL = {
  vi:{worldSrc:"Nguồn dữ liệu", gcredit:"Dữ liệu từ Gachatool.com", collabOn:"Đã bật bản collab · Electro Cat × Gachatool.com", collabOff:"Đã tắt bản collab", ciBack:"Đang trở về bản thường…",
    gachaRegs:"Vùng đất", areaLbl:"Khu", gachaDropTo:"Nơi lưu", gachaImp:"Đã nạp dữ liệu Gachatool", gachaSkip:"Bỏ qua",
    gachaHint:"Kéo thả zip / rar / thư mục pack thô của Gachatool.com vào đây - app tự xếp theo Vùng › Bản › Loại",
    gachaEmpty:"Chưa có dữ liệu Gachatool.com cho mục này - kéo thả pack thô vào đây",
    gErr:{type:"không phải zip / rar / thư mục", loose:"file .json lẻ không mang tên loại/khu - hãy tải bản Full rồi thả nguyên zip / rar / thư mục", region:"không nhận ra vùng đất", empty:"không có file .json nào", bad_kind:"tên 'bản' hoặc loại không hợp lệ", norar:"không đọc được file .rar", encrypted:"file .rar có mật khẩu", bad:"không đọc được"}},
  en:{worldSrc:"Data source", gcredit:"Data from Gachatool.com", collabOn:"Collab build enabled · Electro Cat × Gachatool.com", collabOff:"Collab build disabled", ciBack:"Returning to the standard build…",
    gachaRegs:"Regions", areaLbl:"Area", gachaDropTo:"Saves to", gachaImp:"Gachatool packs imported", gachaSkip:"Skipped",
    gachaHint:"Drop raw Gachatool.com packs (zip / rar / folder) here - they are sorted into Region › Edition › Type",
    gachaEmpty:"No Gachatool.com data here yet - drop raw packs into this window",
    gErr:{type:"not a zip / rar / folder", loose:"a lone .json carries no type/area name - download the Full pack and drop the zip / rar / folder", region:"region not recognised", empty:"no .json files inside", bad_kind:"invalid edition or type name", norar:"could not read the .rar file", encrypted:"password-protected .rar", bad:"could not be read"}},
  ru:{worldSrc:"Источник данных", gcredit:"Данные с Gachatool.com", collabOn:"Коллаб-версия включена · Electro Cat × Gachatool.com", collabOff:"Коллаб-версия выключена", ciBack:"Возврат к обычной версии…",
    gachaRegs:"Регионы", areaLbl:"Зона", gachaDropTo:"Сохраняется в", gachaImp:"Паки Gachatool добавлены", gachaSkip:"Пропущено",
    gachaHint:"Перетащите сюда сырые паки Gachatool.com (zip / rar / папку) - они разложатся по Регион › Издание › Тип",
    gachaEmpty:"Данных Gachatool.com здесь пока нет - перетащите сырые паки в окно",
    gErr:{type:"не zip / rar / папка", loose:"одиночный .json не содержит тип/зону - скачайте Full-пак и перетащите zip / rar / папку", region:"регион не распознан", empty:"внутри нет файлов .json", bad_kind:"недопустимое название издания или типа", norar:"не удалось прочитать .rar", encrypted:".rar защищён паролем", bad:"не удалось прочитать"}},
  pt:{worldSrc:"Fonte dos dados", gcredit:"Dados de Gachatool.com", collabOn:"Versão collab ativada · Electro Cat × Gachatool.com", collabOff:"Versão collab desativada", ciBack:"Voltando à versão padrão…",
    gachaRegs:"Regiões", areaLbl:"Área", gachaDropTo:"Salva em", gachaImp:"Pacotes Gachatool importados", gachaSkip:"Ignorados",
    gachaHint:"Solte aqui os pacotes brutos do Gachatool.com (zip / rar / pasta) - serão organizados em Região › Edição › Tipo",
    gachaEmpty:"Ainda não há dados do Gachatool.com aqui - solte pacotes brutos nesta janela",
    gErr:{type:"não é zip / rar / pasta", loose:"um .json solto não traz tipo/área - baixe o pacote Full e solte o zip / rar / pasta", region:"região não reconhecida", empty:"sem arquivos .json dentro", bad_kind:"nome de edição ou tipo inválido", norar:"não foi possível ler o .rar", encrypted:".rar protegido por senha", bad:"não pôde ser lido"}},
  zh:{worldSrc:"数据来源", gcredit:"数据来自 Gachatool.com", collabOn:"已启用联动版 · Electro Cat × Gachatool.com", collabOff:"已关闭联动版", ciBack:"正在返回标准版…",
    gachaRegs:"地区", areaLbl:"区域", gachaDropTo:"保存至", gachaImp:"已导入 Gachatool 数据包", gachaSkip:"已跳过",
    gachaHint:"将 Gachatool.com 的原始数据包（zip / rar / 文件夹）拖到这里，应用会按 地区 › 版本 › 类型 归类",
    gachaEmpty:"此处暂无 Gachatool.com 数据 - 把原始数据包拖进窗口即可",
    gErr:{type:"不是 zip / rar / 文件夹", loose:"单个 .json 不含类型/区域名称 - 请下载 Full 整合包后拖入 zip / rar / 文件夹", region:"无法识别地区", empty:"包内没有 .json 文件", bad_kind:"版本或类型名无效", norar:"无法读取 .rar 文件", encrypted:".rar 已设密码", bad:"无法读取"}},
  ja:{worldSrc:"データソース", gcredit:"データ出典: Gachatool.com", collabOn:"コラボ版を有効にしました · Electro Cat × Gachatool.com", collabOff:"コラボ版を無効にしました", ciBack:"通常版に戻っています…",
    gachaRegs:"地域", areaLbl:"エリア", gachaDropTo:"保存先", gachaImp:"Gachatool パックを取り込みました", gachaSkip:"スキップ",
    gachaHint:"Gachatool.com の生パック（zip / rar / フォルダ）をここにドロップすると、地域 › 版 › 種類 に分類されます",
    gachaEmpty:"ここにはまだ Gachatool.com のデータがありません - 生パックをウィンドウにドロップしてください",
    gErr:{type:"zip / rar / フォルダ ではない", loose:"単一の .json では種類/エリアが不明 - Full パックをダウンロードして zip / rar / フォルダ をドロップしてください", region:"地域を認識できない", empty:".json ファイルがありません", bad_kind:"版名または種類名が無効", norar:".rar を読み込めません", encrypted:".rar がパスワードで保護されている", bad:"読み込めません"}},
};
for(const k in EXTRACOL) Object.assign(UI[k],EXTRACOL[k]);
const EXTRA8 = {
  vi:{readme:"README", read:"Đọc", close:"Đóng", redirected:"là file chính thức nên đã chuyển sang mục chính thức"},
  en:{readme:"README", read:"Read", close:"Close", redirected:"is an official file, so it was moved to the official section"},
  ru:{readme:"README", read:"Читать", close:"Закрыть", redirected:"официальный файл, поэтому перенесён в официальный раздел"},
  pt:{readme:"README", read:"Ler", close:"Fechar", redirected:"é um arquivo oficial, por isso foi movido para a seção oficial"},
  zh:{readme:"README", read:"阅读", close:"关闭", redirected:"是官方文件，已自动移至官方分类"},
  ja:{readme:"README", read:"読む", close:"閉じる", redirected:"は公式ファイルのため、公式セクションへ移動しました"},
};
for(const k in EXTRA8) Object.assign(UI[k],EXTRA8[k]);
const EXTRA6 = {
  vi:{unoffCat:"Danh mục", onlyFiles:"Chỉ tab có file"},
  en:{unoffCat:"Category", onlyFiles:"Only tabs with files"},
  ru:{unoffCat:"Категория", onlyFiles:"Только с файлами"},
  pt:{unoffCat:"Categoria", onlyFiles:"Só abas com arquivos"},
  zh:{unoffCat:"分类", onlyFiles:"仅显示有文件的标签页"},
  ja:{unoffCat:"カテゴリ", onlyFiles:"ファイルのあるタブのみ"},
};
for(const k in EXTRA6) Object.assign(UI[k],EXTRA6[k]);
const EXTRA9 = {
  vi:{syncTitle:"Tải / cập nhật dữ liệu", syncDesc:"Tải file từ kho dữ liệu online, tự giải nén và xếp đúng vùng / ngôn ngữ / loại. App cũng tự kiểm tra cập nhật mỗi lần mở và mỗi 24 giờ.", syncOpen:"Tải dữ liệu", syncOk:"Mới nhất", syncUpd:"Có bản mới", syncNew:"Chưa tải", syncChecking:"Đang kiểm tra…", syncNoNet:"Không kết nối được tới kho dữ liệu. Hãy kiểm tra mạng rồi thử lại.", syncEmpty:"Kho dữ liệu chưa có file nào.", syncCheck:"Kiểm tra cập nhật", syncSel:"Tải đã chọn", syncAll:"Tải tất cả", syncNone:"Bỏ chọn tất cả", syncLang:"Ngôn ngữ:", syncAllLang:"Tất cả", syncDone:"Đã tải / cập nhật", syncUpToDate:"Mọi file đã là bản mới nhất", syncBusy:"Đang đồng bộ, vui lòng chờ", syncTitleG:"Tải dữ liệu collab · GachaTool", syncDescG:"Mỗi gói là toàn bộ dữ liệu của MỘT vùng đất, giải nén thẳng vào thư mục Data-Collab theo tên vùng. Chọn vùng bạn cần; dữ liệu collab không có chữ ký nên app chỉ so mã hash của kho."},
  en:{syncTitle:"Download / update data", syncDesc:"Download files from the online data store; they are unpacked and sorted by region / language / type automatically. The app also checks for updates on every launch and every 24 hours.", syncOpen:"Download data", syncOk:"Up to date", syncUpd:"Update available", syncNew:"Not downloaded", syncChecking:"Checking…", syncNoNet:"Could not reach the data store. Check your connection and try again.", syncEmpty:"The data store has no files yet.", syncCheck:"Check for updates", syncSel:"Download selected", syncAll:"Download all", syncNone:"Deselect all", syncLang:"Language:", syncAllLang:"All", syncDone:"Downloaded / updated", syncUpToDate:"All files are up to date", syncBusy:"Sync in progress, please wait", syncTitleG:"Download collab data · GachaTool", syncDescG:"Each pack holds a whole region and is written straight into the Data-Collab folder under the region name. Pick the regions you need; collab data is unsigned, so only the repository hash is checked."},
  ru:{syncTitle:"Загрузка / обновление данных", syncDesc:"Загрузите файлы из онлайн-хранилища: они автоматически распаковываются и раскладываются по региону / языку / типу. Приложение также проверяет обновления при каждом запуске и каждые 24 часа.", syncOpen:"Загрузить данные", syncOk:"Актуально", syncUpd:"Есть обновление", syncNew:"Не загружено", syncChecking:"Проверка…", syncNoNet:"Не удалось подключиться к хранилищу. Проверьте соединение и повторите.", syncEmpty:"В хранилище пока нет файлов.", syncCheck:"Проверить обновления", syncSel:"Загрузить выбранное", syncAll:"Загрузить всё", syncNone:"Снять выбор", syncLang:"Язык:", syncAllLang:"Все", syncDone:"Загружено / обновлено", syncUpToDate:"Все файлы актуальны", syncBusy:"Идёт синхронизация, подождите"},
  pt:{syncTitle:"Baixar / atualizar dados", syncDesc:"Baixe arquivos do repositório online; eles são extraídos e organizados por região / idioma / tipo automaticamente. O app também verifica atualizações a cada abertura e a cada 24 horas.", syncOpen:"Baixar dados", syncOk:"Atualizado", syncUpd:"Atualização disponível", syncNew:"Não baixado", syncChecking:"Verificando…", syncNoNet:"Não foi possível acessar o repositório. Verifique a conexão e tente novamente.", syncEmpty:"O repositório ainda não tem arquivos.", syncCheck:"Verificar atualizações", syncSel:"Baixar selecionados", syncAll:"Baixar tudo", syncNone:"Desmarcar tudo", syncLang:"Idioma:", syncAllLang:"Todos", syncDone:"Baixado / atualizado", syncUpToDate:"Todos os arquivos estão atualizados", syncBusy:"Sincronização em andamento, aguarde"},
  zh:{syncTitle:"下载 / 更新数据", syncDesc:"从在线仓库下载文件，自动按地区/语言/类型解压归类。应用每次启动及每 24 小时也会自动检查更新。", syncOpen:"下载数据", syncOk:"已是最新", syncUpd:"有新版本", syncNew:"未下载", syncChecking:"正在检查…", syncNoNet:"无法连接到数据仓库，请检查网络后重试。", syncEmpty:"数据仓库暂无文件。", syncCheck:"检查更新", syncSel:"下载所选", syncAll:"全部下载", syncNone:"取消全选", syncLang:"语言：", syncAllLang:"全部", syncDone:"已下载 / 更新", syncUpToDate:"所有文件均为最新", syncBusy:"正在同步，请稍候"},
  ja:{syncTitle:"データのダウンロード / 更新", syncDesc:"オンラインストアからファイルをダウンロードし、地域・言語・種類別に自動展開・整理します。起動時および24時間ごとに更新も自動確認します。", syncOpen:"データをダウンロード", syncOk:"最新", syncUpd:"更新あり", syncNew:"未ダウンロード", syncChecking:"確認中…", syncNoNet:"データストアに接続できません。ネットワークを確認して再試行してください。", syncEmpty:"データストアにまだファイルがありません。", syncCheck:"更新を確認", syncSel:"選択分をダウンロード", syncAll:"すべてダウンロード", syncNone:"選択解除", syncLang:"言語：", syncAllLang:"すべて", syncDone:"ダウンロード / 更新完了", syncUpToDate:"すべてのファイルは最新です", syncBusy:"同期中、しばらくお待ちください"},
};
for(const k in EXTRA9) Object.assign(UI[k],EXTRA9[k]);
const EXTRA10 = {
  vi:{pin:"Ghim lên đầu", unpin:"Bỏ ghim", inUse:"Đang dùng", emptyDrop:"Kéo thả file .json hoặc .zip vào đây để thêm"},
  en:{pin:"Pin to top", unpin:"Unpin", inUse:"In use", emptyDrop:"Drop .json or .zip files here to add them"},
  ru:{pin:"Закрепить сверху", unpin:"Открепить", inUse:"Используется", emptyDrop:"Перетащите сюда файлы .json или .zip, чтобы добавить"},
  pt:{pin:"Fixar no topo", unpin:"Desafixar", inUse:"Em uso", emptyDrop:"Solte arquivos .json ou .zip aqui para adicionar"},
  zh:{pin:"置顶", unpin:"取消置顶", inUse:"使用中", emptyDrop:"将 .json 或 .zip 文件拖放到此处即可添加"},
  ja:{pin:"上部に固定", unpin:"固定解除", inUse:"使用中", emptyDrop:".json または .zip ファイルをここにドロップして追加"},
};
for(const k in EXTRA10) Object.assign(UI[k],EXTRA10[k]);
/* Tiêu đề thông báo sau khi thả file .zip: "<hành động>: <số gói>" */
const EXTRA11 = {
  vi:{imp:"Đã nhập gói dữ liệu"},
  en:{imp:"Data packs imported"},
  ru:{imp:"Импортировано пакетов"},
  pt:{imp:"Pacotes importados"},
  zh:{imp:"已导入数据包"},
  ja:{imp:"インポートしたパック"},
};
for(const k in EXTRA11) Object.assign(UI[k],EXTRA11[k]);
/* Đặc sản địa phương: nhãn tab 'local' + mã lỗi 'item' (tên file gộp nhiều đặc sản) */
const EXTRA12 = {
  vi:{local:"Đặc sản địa phương", item:"tên file chứa nhiều đặc sản - mỗi gói chỉ nên đặt 1 đặc sản"},
  en:{local:"Local Specialties", item:"file name matches several specialties - use one specialty per pack"},
  ru:{local:"Местные диковинки", item:"в имени файла несколько диковинок - в одном пакете должна быть одна"},
  pt:{local:"Especialidades Locais", item:"o nome do arquivo tem várias especialidades - use uma por pacote"},
  zh:{local:"地方特产", item:"文件名包含多种特产，每个压缩包请只放一种"},
  ja:{local:"特産品", item:"ファイル名に複数の特産品があります。1 パック 1 特産品にしてください"},
};
for(const k in EXTRA12){ UI[k].local = EXTRA12[k].local; UI[k].zipErr = Object.assign({}, UI[k].zipErr, { item: EXTRA12[k].item }); }
/* Mã lỗi bổ sung + gợi ý cách khắc phục cho từng mã lỗi zipErr (6 ngôn ngữ) */
const EXTRA_ZIP_FIX = {
  vi: {
    err: { norar: "không thể giải nén file .rar", read_error: "không đọc được file nén", unsigned: "file chưa có chữ ký chính thức", perm: "không có quyền ghi hoặc tạo thư mục sao lưu", busy: "file waypoint đang bị ứng dụng khác khóa" },
    fix: {
      region: "Đây không phải file chuẩn của app — hãy mở mục File Không Chính Thức rồi thả file này vào.",
      lang: "Đây không phải file chuẩn của app — hãy mở mục File Không Chính Thức rồi thả file này vào.",
      item: "File gộp nhiều đặc sản không thuộc chuẩn chính thức — hãy mở mục File Không Chính Thức rồi thả vào.",
      ambiguous: "File gộp nhiều loại không thuộc chuẩn chính thức — hãy mở mục File Không Chính Thức rồi thả vào.",
      empty: "Kiểm tra lại bên trong file nén phải có ít nhất 1 file waypoint .json hợp lệ.",
      bad: "Tải lại file hoặc nén lại bằng định dạng .zip tiêu chuẩn.",
      encrypted: "Giải nén bằng mật khẩu trước rồi nén lại thành file .zip không đặt mật khẩu.",
      toobig: "Chia nhỏ gói dữ liệu thành các file zip dưới 300 MB.",
      zip64: "Nén lại bằng định dạng ZIP thường (tắt Zip64).",
      method: "Nén lại bằng chuẩn ZIP thông thường (Deflate hoặc Store).",
      norar: "Giải nén file .rar rồi nén lại sang định dạng .zip.",
      read_error: "Đóng các ứng dụng đang mở file này hoặc tải lại file rồi thử lại.",
      unsigned: "Tải gói chính thức từ nút Cập nhật trong app, hoặc mở tab File Không Chính Thức để tự thả vào.",
      perm: "Tắt app, bấm chuột phải vào ElectroCat chọn Run as administrator (Chạy với quyền quản trị), hoặc chuyển thư mục tool ra khỏi ổ C:\\Program Files.",
      busy: "Tạm đóng tool hoặc game đang mở waypoints.json rồi thử bấm Dùng lại."
    }
  },
  en: {
    err: { norar: "cannot extract .rar archive", read_error: "failed to read archive", unsigned: "missing official signature", perm: "no permission to write or create backup folder", busy: "waypoint file is locked by another program" },
    fix: {
      region: "This is not an official pack — open Unofficial Files and drop it there instead.",
      lang: "This is not an official pack — open Unofficial Files and drop it there instead.",
      item: "Packs combining multiple specialties aren't official — open Unofficial Files and drop it there.",
      ambiguous: "Packs combining multiple types aren't official — open Unofficial Files and drop it there.",
      empty: "Make sure the archive contains at least one valid .json waypoint file.",
      bad: "Re-download the file or re-compress it as a standard .zip archive.",
      encrypted: "Extract with the password first, then re-zip without a password.",
      toobig: "Split the pack into smaller zip files under 300 MB.",
      zip64: "Re-compress using standard ZIP (disable Zip64).",
      method: "Re-compress using standard ZIP (Deflate or Store).",
      norar: "Extract the .rar file and re-compress it as .zip.",
      read_error: "Close any program locking the file or re-download it, then try again.",
      unsigned: "Download official packs via the in-app Update button, or drop it into Unofficial Files.",
      perm: "Close the app, right-click ElectroCat and choose Run as administrator, or move your tool folder out of C:\\Program Files.",
      busy: "Close the tool or game currently using waypoints.json, then try again."
    }
  },
  ru: {
    err: { norar: "не удалось распаковать .rar", read_error: "ошибка чтения архива", unsigned: "нет официальной подписи", perm: "нет прав на запись или создание резервной копии", busy: "файл waypoints.json занят другой программой" },
    fix: {
      region: "Это неофициальный файл — откройте «Неофициальные файлы» и перетащите его туда.",
      lang: "Это неофициальный файл — откройте «Неофициальные файлы» и перетащите его туда.",
      item: "Сборники нескольких диковинок — неофициальные. Откройте «Неофициальные файлы» и перетащите туда.",
      ambiguous: "Смешанные пакеты — неофициальные. Откройте «Неофициальные файлы» и перетащите туда.",
      empty: "Убедитесь, что внутри архива есть хотя бы один корректный .json файл.",
      bad: "Скачайте файл заново или перепакуйте в обычный .zip.",
      encrypted: "Распакуйте архив с паролем и перепакуйте в .zip без пароля.",
      toobig: "Разделите архив на части меньше 300 МБ.",
      zip64: "Перепакуйте в обычный ZIP (без Zip64).",
      method: "Перепакуйте стандартным методом сжатия ZIP (Deflate или Store).",
      norar: "Распакуйте .rar и перепакуйте в формат .zip.",
      read_error: "Закройте программы, использующие файл, или скачайте его заново.",
      unsigned: "Загрузите официальный пакет через кнопку обновления или перетащите в «Неофициальные файлы».",
      perm: "Закройте приложение, нажмите ПКМ по ElectroCat → «Запуск от имени администратора» или перенесите папку инструмента из C:\\Program Files.",
      busy: "Закройте инструмент или игру, использующую waypoints.json, и повторите попытку."
    }
  },
  pt: {
    err: { norar: "não foi possível extrair o .rar", read_error: "erro ao ler o arquivo", unsigned: "sem assinatura oficial", perm: "sem permissão para gravar ou criar pasta de backup", busy: "o arquivo de waypoints está bloqueado por outro programa" },
    fix: {
      region: "Este não é um pacote oficial — abra Arquivos Não Oficiais e solte-o lá.",
      lang: "Este não é um pacote oficial — abra Arquivos Não Oficiais e solte-o lá.",
      item: "Pacotes com várias especialidades não são oficiais — abra Arquivos Não Oficiais e solte-o lá.",
      ambiguous: "Pacotes com vários tipos não são oficiais — abra Arquivos Não Oficiais e solte-o lá.",
      empty: "Verifique se há pelo menos um arquivo .json válido dentro do zip.",
      bad: "Baixe novamente ou compacte como um arquivo .zip padrão.",
      encrypted: "Extraia com a senha primeiro e compacte novamente em .zip sem senha.",
      toobig: "Divida o pacote em arquivos zip menores que 300 MB.",
      zip64: "Compacte novamente em ZIP padrão (desative o Zip64).",
      method: "Compacte usando o método ZIP padrão (Deflate ou Store).",
      norar: "Extraia o .rar e compacte novamente no formato .zip.",
      read_error: "Feche programas que estejam usando o arquivo ou baixe novamente.",
      unsigned: "Baixe pacotes oficiais pelo botão Atualizar do app ou solte em Arquivos Não Oficiais.",
      perm: "Feche o app, clique com o botão direito em ElectroCat → Executar como administrador, ou mova a pasta da ferramenta para fora de C:\\Program Files.",
      busy: "Feche a ferramenta ou o jogo que está usando waypoints.json e tente novamente."
    }
  },
  zh: {
    err: { norar: "无法解压 .rar 文件", read_error: "无法读取压缩包", unsigned: "缺少官方签名", perm: "没有写入或创建备份文件夹的权限", busy: "路径点文件正被其他程序占用" },
    fix: {
      region: "这不是官方标准包，请打开「非官方文件」分类后再拖入。",
      lang: "这不是官方标准包，请打开「非官方文件」分类后再拖入。",
      item: "包含多个特产的压缩包不属于官方包，请打开「非官方文件」后再拖入。",
      ambiguous: "混合类型的压缩包不属于官方包，请打开「非官方文件」后再拖入。",
      empty: "请确认压缩包内至少包含 1 个有效的 .json 路径点文件。",
      bad: "请重新下载，或重新打包为标准 .zip 格式。",
      encrypted: "请先输入密码解压，再重新打包为无密码的 .zip。",
      toobig: "请将文件拆分为小于 300 MB 的压缩包。",
      zip64: "请使用标准 ZIP 格式重新压缩（关闭 Zip64）。",
      method: "请使用标准 ZIP 压缩方式（Deflate 或 Store）重新打包。",
      norar: "请先解压 .rar，再重新压缩为 .zip 格式。",
      read_error: "请关闭占用该文件的程序或重新下载后再试。",
      unsigned: "请通过应用内更新按钮下载官方包，或拖入「非官方文件」分类。",
      perm: "请关闭应用，右键 ElectroCat 选择「以管理员身份运行」，或将工具目录移出 C:\\Program Files。",
      busy: "请先关闭正在占用 waypoints.json 的工具或游戏，然后重试。"
    }
  },
  ja: {
    err: { norar: ".rar を展開できません", read_error: "アーカイブを読み込めません", unsigned: "公式署名がありません", perm: "書き込みまたはバックアップ作成の権限がありません", busy: "waypoints.json が他のアプリで使用中です" },
    fix: {
      region: "公式パックではありません。「非公式ファイル」を開いてドロップしてください。",
      lang: "公式パックではありません。「非公式ファイル」を開いてドロップしてください。",
      item: "複数の特産品を含むパックは非公式です。「非公式ファイル」を開いてドロップしてください。",
      ambiguous: "複数タイプを含むパックは非公式です。「非公式ファイル」を開いてドロップしてください。",
      empty: "有効な .json ファイルが 1 つ以上含まれているか確認してください。",
      bad: "再ダウンロードするか、標準の .zip 形式で再圧縮してください。",
      encrypted: "一度パスワードで展開し、パスワードなしの .zip で再圧縮してください。",
      toobig: "300 MB 未満になるようファイルを分割してください。",
      zip64: "Zip64 をオフにして標準 ZIP で再圧縮してください。",
      method: "標準の ZIP 圧縮方式（Deflate / Store）で再圧縮してください。",
      norar: ".rar を展開して .zip 形式で再圧縮してください。",
      read_error: "ファイルを使用中のアプリを閉じるか、再ダウンロードしてお試しください。",
      unsigned: "アプリ内の更新ボタンから公式パックを取得するか、「非公式ファイル」にドロップしてください。",
      perm: "アプリを閉じ、ElectroCat を右クリックして「管理者として実行」するか、ツールフォルダを C:\\Program Files 外へ移動してください。",
      busy: "waypoints.json を使用中のツールやゲームを閉じてからもう一度お試しください。"
    }
  }
};
for(const k in EXTRA_ZIP_FIX){
  UI[k].zipErr = Object.assign({}, UI[k].zipErr, EXTRA_ZIP_FIX[k].err);
  UI[k].zipFix = EXTRA_ZIP_FIX[k].fix;
}

/* ===== màn tải file toàn cửa sổ (vẽ theo web): tên riêng bắt đầu bằng "sy" để không đụng khoá cũ =====
   mọi chuỗi có {n}/{z} đều được app.js thay số -> đừng nhét số cứng vào từ điển. */
const EXTRA13 = {
  vi:{syTag:"Kho dữ liệu", sySearch:"Tìm theo tên gói…", syStatTot:"{n} gói trong kho", syStatOk:"{n} đã mới nhất", syStatPend:"{n} cần tải", syStatSize:"{z} chờ tải", syPickAll:"Chọn tất cả", sySelN:"{n} đã chọn", syFiles:"gói", syFile1:"gói", syOther:"Chưa xếp loại", syNoMatch:"Không có gói nào khớp bộ lọc.", syDockHint:"Bấm dòng để chọn · tự giải nén và xếp đúng chỗ", syCatHint:"Tick ô để chọn cả vùng · bấm tên vùng để xem từng gói", syPackFull:"Trọn bộ {lang}", syInstalled:"{ok}/{tot} đã có", syAllDone:"Tất cả {n} gói đã là bản mới nhất", syGop:"Bản gộp", syChia:"Bản chia lẻ", syDlThis:"Tải mục này", syBack:"← Về trang tải tổng", syNotReady:"File cho mục này chưa được hoàn thành xong, hãy đợi pxtk.08 làm xong nhé.", syJump:"Chọn vùng nhanh", syRegAll:"Tất cả vùng", syAutoMiss:"Tự động tải file mới / còn thiếu", syAutoMissD:"Tự tải file mới đăng hoặc chưa có theo ngôn ngữ mặc định khi mở app và mỗi 24 giờ."},
  en:{syTag:"Data repository", sySearch:"Search packs by name…", syStatTot:"{n} packs in the store", syStatOk:"{n} up to date", syStatPend:"{n} to download", syStatSize:"{z} pending", syPickAll:"Select all", sySelN:"{n} selected", syFiles:"packs", syFile1:"pack", syOther:"Unclassified", syNoMatch:"No packs match this filter.", syDockHint:"Click rows to select · auto-unpacked & sorted", syCatHint:"Tick to pick a region · click a region to pick packs", syPackFull:"Full {lang} pack", syInstalled:"{ok}/{tot} installed", syAllDone:"All {n} packs are up to date", syGop:"Combined", syChia:"Split", syDlThis:"Download this", syBack:"← Back to all downloads", syNotReady:"Files for this category aren't finished yet - please wait for pxtk.08.", syJump:"Jump to region", syRegAll:"All regions", syAutoMiss:"Auto-download new / missing files", syAutoMissD:"Automatically downloads newly uploaded or missing packs in your default language on launch and every 24h."},
  ru:{syTag:"Хранилище данных", sySearch:"Поиск по имени пакета…", syStatTot:"{n} пакетов в хранилище", syStatOk:"{n} актуально", syStatPend:"{n} нужно загрузить", syStatSize:"{z} в очереди", syPickAll:"Выбрать все", sySelN:"выбрано: {n}", syFiles:"пакетов", syFile1:"пакет", syOther:"Без категории", syNoMatch:"Нет пакетов по этому фильтру.", syDockHint:"Клик для выбора · авто-распаковка и раскладка", syCatHint:"Галочка - весь регион · клик - отдельные пакеты", syPackFull:"Полный набор · {lang}", syInstalled:"{ok}/{tot} установлено", syAllDone:"Все {n} пакетов актуальны", syGop:"Единый", syChia:"Раздельно", syDlThis:"Загрузить это", syBack:"← Ко всем загрузкам", syNotReady:"Файлы для этой категории ещё не готовы - подождите pxtk.08.", syJump:"К регионам", syRegAll:"Все регионы", syAutoMiss:"Автозагрузка новых / недостающих файлов", syAutoMissD:"Автоматически скачивает новые и недостающие пакеты для языка по умолчанию при запуске и каждые 24 ч."},
  pt:{syTag:"Repositório de dados", sySearch:"Buscar pacote pelo nome…", syStatTot:"{n} pacotes no repositório", syStatOk:"{n} atualizados", syStatPend:"{n} para baixar", syStatSize:"{z} pendentes", syPickAll:"Selecionar todos", sySelN:"{n} selecionados", syFiles:"pacotes", syFile1:"pacote", syOther:"Sem classificação", syNoMatch:"Nenhum pacote corresponde a este filtro.", syDockHint:"Clique para marcar · extração e organização automáticas", syCatHint:"Marque para escolher a região · clique para ver pacotes", syPackFull:"Pacote completo · {lang}", syInstalled:"{ok}/{tot} instalados", syAllDone:"Todos os {n} pacotes estão atualizados", syGop:"Unificado", syChia:"Separado", syDlThis:"Baixar isto", syBack:"← Voltar aos downloads", syNotReady:"Os arquivos desta categoria ainda não estão prontos - aguarde pxtk.08.", syJump:"Ir para região", syRegAll:"Todas as regiões", syAutoMiss:"Baixar novos / faltantes automaticamente", syAutoMissD:"Baixa automaticamente pacotes novos ou faltantes no idioma padrão ao abrir o app e a cada 24h."},
  zh:{syTag:"数据仓库", sySearch:"按名称搜索数据包…", syStatTot:"仓库共 {n} 个包", syStatOk:"{n} 已最新", syStatPend:"{n} 待下载", syStatSize:"待下载 {z}", syPickAll:"全选", sySelN:"已选 {n}", syFiles:"个包", syFile1:"个包", syOther:"未分类", syNoMatch:"没有符合筛选的数据包。", syDockHint:"点击行即可选择 · 自动解压并归类", syCatHint:"勾选整区 · 点击区域查看单个包", syPackFull:"{lang} 完整合集", syInstalled:"已安装 {ok}/{tot}", syAllDone:"全部 {n} 个包均为最新", syGop:"合并版", syChia:"分割版", syDlThis:"下载此类", syBack:"← 返回全部下载", syNotReady:"此类别的文件尚未完成，请等待 pxtk.08。", syJump:"跳转到区域", syRegAll:"全部区域", syAutoMiss:"自动下载新增 / 缺失文件", syAutoMissD:"启动应用及每 24 小时自动下载默认语言的新增或未下载数据包。"},
  ja:{syTag:"データストア", sySearch:"パック名で検索…", syStatTot:"ストア内 {n} パック", syStatOk:"{n} 最新", syStatPend:"{n} 未取得", syStatSize:"未取得 {z}", syPickAll:"すべて選択", sySelN:"{n} 選択中", syFiles:"パック", syFile1:"パック", syOther:"未分類", syNoMatch:"条件に合うパックがありません。", syDockHint:"行をクリックして選択 · 自動で解凍・分類", syCatHint:"チェックで地域一括 · クリックで個別選択", syPackFull:"{lang} フルパック", syInstalled:"{ok}/{tot} 導入済み", syAllDone:"全 {n} パックが最新です", syGop:"統合版", syChia:"分割版", syDlThis:"これをダウンロード", syBack:"← 一覧に戻る", syNotReady:"このカテゴリのファイルはまだ未完成です。pxtk.08 の完了をお待ちください。", syJump:"地域へ移動", syRegAll:"すべての地域", syAutoMiss:"新規・未取得ファイルを自動ダウンロード", syAutoMissD:"起動時および 24 時間ごとに、既定言語の新規・未取得パックを自動でダウンロードします。"},
};
for(const k in EXTRA13) Object.assign(UI[k],EXTRA13[k]);
