# Меню кадров для роликов о недвижимости

Рабочий список операторских приёмов, из которого сценарий выбирает кадры. Источник терминов и разборов «когда ставить / что ломается» — открытая библиотека Melies, 424 приёма: <https://melies.co/cinematic-techniques> (страница приёма: `/cinematic-techniques/РАЗДЕЛ/ПРИЁМ`, например `camera-movement/crane-up`). Тексты библиотеки сюда не копируются: ниже наш отбор, наши формулировки под Seedance и наши ограничения.

## Как пользоваться

- На сцену — один приём движения. Два движения в одном кадре модель смешивает, и мысль кадра теряется.
- В подсказке называть приём словами оператора и сразу запрещать его «ложного двойника» (см. колонку «Чем подменяет модель»).
- Наши постоянные строки добавляются к любому приёму: одежда первой строкой (`Wardrobe: …`), «Only the man is taken from Image 1 …, not its clothes, not its dark office», «He does not speak, no dialogue, no microphone, no text, no logos».
- Лицо крупно не снимаем: ведущий со спины или общим планом (решение Виталия от 03.12.2026).
- Сильные приёмы (эффект Хичкока, пролёт сквозь предмет, ускорение-замедление) — не чаще одного раза на ролик.
- Статус «проверен» ставится только после нашего дубля в Seedance 2.5; остальное — кандидаты.

## Движение камеры

| Приём | Где ставить в ролике о недвижимости | Формулировка для Seedance | Чем подменяет модель | Статус |
|---|---|---|---|---|
| Push in (медленный наезд) | Ведущий у перил смотрит на вид; момент «вот он, угол» | `Very slow push in toward the man over 5 seconds, fixed lens, the camera physically moves closer, slight parallax of the railing` | Оптическим зумом: картинка растёт, передний план не сдвигается | проверен (балкон, 03.12) |
| Pull out (отъезд) | Финал: человек остаётся, вид занимает кадр | `Slow pull out from the man, fixed lens, the frame widens to reveal the park, balcony edges pass the frame borders` | Зумом без параллакса | проверен (закат, 03.12) |
| Follow (со спины) | Дорога пешком: к моллу, в парк, по набережной | `Follow shot behind the man at a fixed distance on a gimbal, his back in the foreground, the path opening ahead` | Съёмкой сбоку или лицом к камере | проверен (молл, 03.12) |
| Tracking (параллельный проезд) | Проход вдоль фасада, бассейна, колоннады | `Lateral tracking shot at walking pace on a parallel path, shoulder height, near palms pass fast, the building passes slowly` | Панорамой с места: нет скользящего переднего плана | кандидат |
| Parallax (слои глубины) | Облёт без человека: пальмы — бассейн — башня | `The camera slides sideways; foreground palms move faster than the pool, the tower barely moves; no zoom` | Зумом «одной карточкой» | кандидат |
| Crane up (подъём-раскрытие) | Открытие: от человека или входа вверх к башне и парку | `The camera cranes smoothly up and slightly back from shoulder height above the man, revealing the towers and the park, 5 seconds, one continuous move` | Наклоном камеры вверх или склейкой на аэросъёмку | кандидат |
| Aerial pullback (уход вверх) | Конец блока про район: дом превращается в точку на карте | `The camera rises and pulls back from the building until the district dominates the frame, drone, continuous` | Коротким подъёмом крана | кандидат |
| Aerial push in (с высоты к объекту) | Заход: район сверху → наш корпус → наш угол | `The camera descends and pushes in from high altitude toward the corner of the tower, continuous, no cut` | Зумом по неподвижной картинке | кандидат |
| Orbit (облёт вокруг) | Башня или макет в центре, фон идёт лентой | `The camera orbits around the tower at a constant radius, always facing it, the tower does not rotate, no zoom` | Вращением самого объекта | кандидат |
| Pedestal up (вертикальный подъём) | Подъём вдоль фасада по этажам до «нашего» | `The camera rises straight up along the facade, tilt locked, floors slide down the frame` | Наклоном вверх, горизонт «заваливается» | кандидат |
| Through object in (сквозь предмет) | Вход в квартиру через окно или дверной проём | `One continuous move: the camera travels through the open balcony door and arrives in the living room, the door frame keeps its thickness` | Обычной склейкой | кандидат, один раз на ролик |
| Dolly zoom (эффект Хичкока) | Удар-открытие: человек держит размер, город за ним «растягивается» | `Dolly zoom: the camera dollies back while the lens zooms in, the man stays exactly the same size, the skyline behind him compresses, no ordinary push-in` | Обычным наездом: человек растёт | кандидат, один раз на ролик |
| Whip pan (смазанный поворот) | Переход между локациями | Снимать два кадра с резким уходом и приходом в одну сторону, стык — в монтаже | Быстрой панорамой без смаза | кандидат; надёжнее делать в монтаже |
| Hyperlapse (движение в ускоренном времени) | Путь от дома до молла за две секунды | `Hyperlapse along the palm-lined path toward the mall, time compressed, clouds and people racing, the camera glides forward` | Таймлапсом с неподвижной точки | кандидат |

## Свет и время суток

| Приём | Где ставить | Что писать | Чего не допускать | Статус |
|---|---|---|---|---|
| Golden hour | Балкон, парк, финал | `the sun just above the horizon, long warm shadows` | Высокого солнца с оранжевым фильтром | проверен |
| Blue hour | Башни с огнями окон, бассейн вечером | `deep blue sky still glowing, warm window lights on, no visible sun` | Чёрного ночного неба | кандидат |
| Silhouette | Ведущий в проёме на фоне заката (лицо не нужно) | `bright background, the figure dark and readable in outline, no facial detail` | Тёмной фигуры на тёмном фоне | кандидат |
| Window light | Интерьер днём | `the window is the only light source, soft directional light, the room falls off into shade` | Студийного света «в лоб» | кандидат |

## Оптика, композиция, монтаж

| Приём | Где ставить | Что писать или делать | Статус |
|---|---|---|---|
| Establishing shot | Первый кадр блока: где и когда | Назвать место, час и погоду; хватит малого движения (вода, листья) | проверен (кадры Emaar) |
| Compression (телеобъектив) | Башня «прижата» к парку или моллу: показать близость | `telephoto compression, far camera, the tower stacked right behind the park` | кандидат |
| Tilt-shift (макет) | Район сверху как модель | `high viewpoint, thin horizontal band of focus, blur follows depth, no hard blur stripe` | кандидат |
| Leading lines | Аллея, бассейн, перила ведут взгляд к дому | Назвать, из чего линии и куда приходят | кандидат |
| Frame in frame | Вид из квартиры через проём окна | Назвать проём и какая сторона светлее | кандидат |
| Match cut | Круг плана → бассейн сверху; рамка на генплане → рамка на фасаде | Два отдельных кадра с одинаковым положением формы, стык в монтаже, без перетекания | кандидат; делается в монтаже |
| Speed ramp | Один акцент: нырок в бассейн, взмах ракетки | `real-time, then the key beat stretches into slow motion, then recovers` | кандидат, один раз на ролик |
| Timelapse landscape | Смена дня над парком | `shadows sweep, clouds race, buildings stay solid` | кандидат |

## Что из библиотеки не берём

- Раздел «Viral looks» (45 шт.) и трюковые движения (наезд в глаз, в рот, «еда-зум», автопогони): не наш жанр.
- Крупные планы лица и портретные схемы света: лицо в кадре не показываем.
- Готовые промпты как есть: они короткие и общие, написаны под генератор самого Melies; под Seedance нужны наши строки про одежду, материал лица и запреты.
