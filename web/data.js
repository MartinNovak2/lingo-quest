const EN='hello|thank you|water|apple|cat|dog|bread|house|sun|book|friend|moon|fish|flower|car|tea'.split('|');
const EM=['👋','🙏','💧','🍎','🐱','🐶','🍞','🏠','☀️','📖','🤝','🌙','🐟','🌸','🚗','🍵'];
const D={
es:['Spanish','🇪🇸','es-ES','hola|gracias|agua|manzana|gato|perro|pan|casa|sol|libro|amigo|luna|pez|flor|coche|té'],
fr:['French','🇫🇷','fr-FR','bonjour|merci|eau|pomme|chat|chien|pain|maison|soleil|livre|ami|lune|poisson|fleur|voiture|thé'],
de:['German','🇩🇪','de-DE','hallo|danke|Wasser|Apfel|Katze|Hund|Brot|Haus|Sonne|Buch|Freund|Mond|Fisch|Blume|Auto|Tee'],
it:['Italian','🇮🇹','it-IT','ciao|grazie|acqua|mela|gatto|cane|pane|casa|sole|libro|amico|luna|pesce|fiore|auto|tè'],
pt:['Portuguese','🇧🇷','pt-BR','olá|obrigado|água|maçã|gato|cachorro|pão|casa|sol|livro|amigo|lua|peixe|flor|carro|chá'],
sl:['Slovenian','🇸🇮','sl-SI','zdravo|hvala|voda|jabolko|mačka|pes|kruh|hiša|sonce|knjiga|prijatelj|luna|riba|cvet|avto|čaj'],
nl:['Dutch','🇳🇱','nl-NL','hallo|dank je|water|appel|kat|hond|brood|huis|zon|boek|vriend|maan|vis|bloem|auto|thee'],
sv:['Swedish','🇸🇪','sv-SE','hej|tack|vatten|äpple|katt|hund|bröd|hus|sol|bok|vän|måne|fisk|blomma|bil|te'],
pl:['Polish','🇵🇱','pl-PL','cześć|dziękuję|woda|jabłko|kot|pies|chleb|dom|słońce|książka|przyjaciel|księżyc|ryba|kwiat|samochód|herbata'],
cs:['Czech','🇨🇿','cs-CZ','ahoj|děkuji|voda|jablko|kočka|pes|chléb|dům|slunce|kniha|přítel|měsíc|ryba|květina|auto|čaj'],
ro:['Romanian','🇷🇴','ro-RO','bună|mulțumesc|apă|măr|pisică|câine|pâine|casă|soare|carte|prieten|lună|pește|floare|mașină|ceai'],
hu:['Hungarian','🇭🇺','hu-HU','szia|köszönöm|víz|alma|macska|kutya|kenyér|ház|nap|könyv|barát|hold|hal|virág|autó|tea'],
fi:['Finnish','🇫🇮','fi-FI','hei|kiitos|vesi|omena|kissa|koira|leipä|talo|aurinko|kirja|ystävä|kuu|kala|kukka|auto|tee'],
tr:['Turkish','🇹🇷','tr-TR','merhaba|teşekkürler|su|elma|kedi|köpek|ekmek|ev|güneş|kitap|arkadaş|ay|balık|çiçek|araba|çay'],
id:['Indonesian','🇮🇩','id-ID','halo|terima kasih|air|apel|kucing|anjing|roti|rumah|matahari|buku|teman|bulan|ikan|bunga|mobil|teh'],
vi:['Vietnamese','🇻🇳','vi-VN','xin chào|cảm ơn|nước|táo|mèo|chó|bánh mì|nhà|mặt trời|sách|bạn|mặt trăng|cá|hoa|xe hơi|trà'],
sw:['Swahili','🇰🇪','sw-KE','habari|asante|maji|tofaa|paka|mbwa|mkate|nyumba|jua|kitabu|rafiki|mwezi|samaki|ua|gari|chai'],
ru:['Russian','🇷🇺','ru-RU','привет|спасибо|вода|яблоко|кошка|собака|хлеб|дом|солнце|книга|друг|луна|рыба|цветок|машина|чай','privet|spasibo|voda|yabloko|koshka|sobaka|khleb|dom|solntse|kniga|drug|luna|ryba|tsvetok|mashina|chay'],
uk:['Ukrainian','🇺🇦','uk-UA','привіт|дякую|вода|яблуко|кіт|собака|хліб|дім|сонце|книга|друг|місяць|риба|квітка|машина|чай','pryvit|dyakuyu|voda|yabluko|kit|sobaka|khlib|dim|sontse|knyha|druh|misyats|ryba|kvitka|mashyna|chai'],
el:['Greek','🇬🇷','el-GR','γεια σου|ευχαριστώ|νερό|μήλο|γάτα|σκύλος|ψωμί|σπίτι|ήλιος|βιβλίο|φίλος|φεγγάρι|ψάρι|λουλούδι|αυτοκίνητο|τσάι','yia sou|efharisto|nero|milo|gata|skylos|psomi|spiti|ilios|vivlio|filos|fengari|psari|louloudi|aftokinito|tsai'],
he:['Hebrew','🇮🇱','he-IL','שלום|תודה|מים|תפוח|חתול|כלב|לחם|בית|שמש|ספר|חבר|ירח|דג|פרח|מכונית|תה','shalom|toda|mayim|tapuach|chatul|kelev|lechem|bayit|shemesh|sefer|chaver|yareach|dag|perach|mechonit|te'],
ar:['Arabic','🇸🇦','ar-SA','مرحبا|شكرا|ماء|تفاحة|قطة|كلب|خبز|بيت|شمس|كتاب|صديق|قمر|سمكة|زهرة|سيارة|شاي','marhaba|shukran|maa|tuffaha|qitta|kalb|khubz|bayt|shams|kitaab|sadeeq|qamar|samaka|zahra|sayyara|shaay'],
fa:['Persian','🇮🇷','fa-IR','سلام|ممنون|آب|سیب|گربه|سگ|نان|خانه|خورشید|کتاب|دوست|ماه|ماهی|گل|ماشین|چای','salaam|mamnoon|aab|sib|gorbe|sag|naan|khaane|khorshid|ketaab|doost|maah|maahi|gol|maashin|chaay'],
hi:['Hindi','🇮🇳','hi-IN','नमस्ते|धन्यवाद|पानी|सेब|बिल्ली|कुत्ता|रोटी|घर|सूरज|किताब|दोस्त|चाँद|मछली|फूल|गाड़ी|चाय','namaste|dhanyavaad|paani|seb|billi|kutta|roti|ghar|sooraj|kitaab|dost|chaand|machhli|phool|gaadi|chai'],
bn:['Bengali','🇧🇩','bn-BD','নমস্কার|ধন্যবাদ|পানি|আপেল|বিড়াল|কুকুর|রুটি|বাড়ি|সূর্য|বই|বন্ধু|চাঁদ|মাছ|ফুল|গাড়ি|চা','nomoshkar|dhonnobad|pani|apel|biral|kukur|ruti|bari|surjo|boi|bondhu|chand|mach|phul|gari|cha'],
th:['Thai','🇹🇭','th-TH','สวัสดี|ขอบคุณ|น้ำ|แอปเปิล|แมว|หมา|ขนมปัง|บ้าน|ดวงอาทิตย์|หนังสือ|เพื่อน|ดวงจันทร์|ปลา|ดอกไม้|รถ|ชา','sawatdee|khop khun|nam|aeppoen|maeo|maa|khanom pang|baan|duang aathit|nangsue|phuean|duang chan|pla|dok mai|rot|chaa'],
ja:['Japanese','🇯🇵','ja-JP','こんにちは|ありがとう|みず|りんご|ねこ|いぬ|パン|いえ|たいよう|ほん|ともだち|つき|さかな|はな|くるま|おちゃ','konnichiwa|arigatō|mizu|ringo|neko|inu|pan|ie|taiyō|hon|tomodachi|tsuki|sakana|hana|kuruma|ocha'],
ko:['Korean','🇰🇷','ko-KR','안녕하세요|감사합니다|물|사과|고양이|개|빵|집|해|책|친구|달|물고기|꽃|자동차|차','annyeonghaseyo|gamsahamnida|mul|sagwa|goyangi|gae|ppang|jip|hae|chaek|chingu|dal|mulgogi|kkot|jadongcha|cha'],
zh:['Mandarin','🇨🇳','zh-CN','你好|谢谢|水|苹果|猫|狗|面包|房子|太阳|书|朋友|月亮|鱼|花|车|茶','nǐ hǎo|xièxie|shuǐ|píngguǒ|māo|gǒu|miànbāo|fángzi|tàiyáng|shū|péngyou|yuèliang|yú|huā|chē|chá']};
const L={},W=EN.map((e,i)=>({en:e,em:EM[i],t:{},r:{}}));
for(const k in D){const d=D[k];L[k]={n:d[0],f:d[1],v:d[2],r:!!d[4]};d[3].split('|').forEach((x,i)=>W[i].t[k]=x);if(d[4])d[4].split('|').forEach((x,i)=>W[i].r[k]=x)}
