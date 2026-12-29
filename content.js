// =============================================
// 参加者が読む文章と、進む順番。ここだけ書き換えればサイトに反映される。
// ` ` の中は、書いたとおりに改行される。
// =============================================
window.GAME = {
  title: '謎解きミート 〜答えはファインダーの中に〜', // 表紙の文字は images/title-cover.png

  // 進み具合と写真の送り先（server/Code.gs を動かしたURL）。空のときは送らず、写真も○×なしで進む
  link: 'https://script.google.com/macros/s/AKfycbxMe-zq-LyAAQ0AGdXMPztoYuWA61YD4B6XQQXZxf6VabRIizemRukJLJaFK2mhUEP_/exec',

  // 謎（Canva「謎解きの問題（編集用）」から書き出した画像）。番号は画面に出る case の番号
  //   4〜7 は Canva と番号が違う（4＝Canvaの6、5＝Canvaの4、6＝Canvaの7、7＝Canvaの5）。元の画像は shitami/nazo-original/
  //   answers … 正解（いくつでも。ひらがな/カタカナ、全角/半角、大文字/小文字の違いは自動で同じ扱い）
  puzzles: {
    1: { answers: ['カレー'], alt: '31−45＝？（？は上下が逆さま）' },
    2: { answers: ['ノート'], alt: '20：20：20＝ヘ、13：30：40＝イ。このとき、13：40：40ー15：00：30＝？' },
    3: { answers: ['ナノハナ', '菜の花'], alt: '線が交わったり、重ならずに伸びたりしている図の上に、1から4の番号がついた丸がある' },
    4: { answers: ['9', '九', 'nine', 'ナイン'], alt: '1→8→2→1、9→8→10→9、3→8→3、13→？→8→13。？に入る1桁の数字は何か' },
    5: { answers: ['かもしか'], alt: '時間の中心、物語のはじまり、お話の終わり、世界の真ん中' },
    6: { answers: ['スパイス', 'spice'], alt: '色のついた形が並んでいる。カタカナで答えよ' },
    7: { answers: ['アイマスク'], alt: '「いろつとろ」の左と「であやれま」の右に、共通して入る5文字の言葉は？' },
  },

  why: '謎を解いて容疑者の場所を知ろう', // 謎の画面の一番上に出す、解く理由

  // 話を聞く容疑者5人（訪ねる順番）
  //   place … 向かう場所   map … 地図のリンク、または地図で検索する言葉
  //   talk … 景色の話   after … その場所の写真を載せたあとの話（before は、その前の地の文。next は、話の最後に続ける言葉で、犯人選びの画面には出さない）
  people: [
    { id: 'shujin', name: 'ギャラリーの主人', place: '丸の内仲通りの銀の人', map: 'https://maps.app.goo.gl/UMvP5mKreFrv4Lmz9',
      talk: `展示候補の写真のことなら、遠藤さんから聞いていますよ
仲通りに立つ、銀色の人を撮った一枚です
両手を、空に向かって上げていると話していました`,
      after: `私は、最後の一枚を飾ることには反対でした
理由は……私の口からは言えません
ですが、盗んだりはしませんよ` },
    { id: 'deshi', name: '遠藤の一番弟子', place: 'KITTEの屋上庭園', map: 'https://maps.app.goo.gl/k385yNgzonhx5Tg36',
      talk: `先生が話していたのは、屋上から見下ろした一枚です
東京駅の一番上の窓は丸かったそうです
先生は、あの眺めが好きでした`,
      after: `最後の一枚は、布に包まれたまま会場に届きました
私はまだ、どんな写真なのか見ていないんです
先生から、話を聞いただけで`,
      next: `そうだ！あの人なら何かわかるかもしれないので場所お伝えしますね！` },
    { id: 'nakama', name: '昔の写真仲間', place: '東京国際フォーラム', map: '東京国際フォーラム ガラス棟',
      talk: `いい一枚だ
あいつにも見せたかったな
展示候補の写真のことなら聞いているよ
ここのガラス棟を撮ったものだ
クジラのお腹でダブルピースしてた`,
      after: `実は、あいつとは最後に言い争ったままなんだ
なぜ最後にその一枚なんだ、と聞いた
あいつは、笑うだけだったよ` },
    { id: 'kisha', name: '遠藤を追っていた記者', place: 'ブリックスクエア', map: '丸の内ブリックスクエア 一号館広場',
      talk: `展示候補の写真なら、取材のときに聞きました
冬なのに綺麗な菜の花が咲いていたそうです
手帳にもそう書いてあります`,
      before: '記者は、手帳を閉じる前に少し迷った',
      after: `記事にはしていませんが、ずっと気になっていることがあるんです
遠藤一会は、何かを隠していた` },
    { id: 'shushuka', name: '写真の収集家', place: '和田倉噴水公園', map: 'https://maps.app.goo.gl/7WVb2wVmP7footYs8',
      talk: `噴水を撮った写真だと聞いたよ
大きな噴水の裏にいくと黄色い魚がゆらゆら泳いでいたそうだ`,
      after: `晩年の遠藤の作品は、柔らかくて、ぼんやりした写真が増えた
昔と変わったと言う人もいたが、私はそれも好きだったよ
だから最後の一枚も、譲ってほしいと頼んだんだ
断られてしまったがね` },
  ],

  // 容疑者リストに載せるだけの人（話を聞く画面や、犯人を選ぶ画面には出ない）。id は images/ のシルエットの名前
  others: [
    { id: 'keibiin', name: '会場の警備員' },
    { id: 'fan', name: '遠藤のファン' },
    { id: 'hyoronka', name: '美術評論家' },
  ],
  // 容疑者リストに並べる順番
  listOrder: ['hyoronka', 'shushuka', 'deshi', 'keibiin', 'kisha', 'fan', 'shujin', 'nakama'],

  // 進む順番。上から1画面ずつ
  //   story … 読む画面   puzzle … 謎（no に2つ並べると同時に出る。why で解く理由を変えられる）   photo … 写真を載せる画面   visit … 話を聞いて、その場所で撮る画面
  //   after … 写真を載せたあとの話   pick … 人を選ぶ画面   show … 写真展   （enter: 'burst' … 影がグワッと迫ってきて切り替わる、enter: 'warm' … 暖かい光に包まれて切り替わる）   card … ストーリーに載せられる記念の1枚（画像は assets/card.js で作る）
  //   文章の部品： { text } 地の文  { letter } 手紙  { say, name } 話し言葉  { big } 大きく出す1行  { image } 画像  { envelope } 3秒後に落ちてくる封筒（これより下は、落ちたあとに出る）  { suspects } 容疑者8人の一覧
  steps: [
    { type: 'cover', name: '表紙', bg: 'station' },
    { type: 'story', name: 'ナレーション', bg: 'building', button: '次へ', parts: [{ text: `2026年12月
大物写真家、遠藤一会がこの世を去った

彼には、開くはずだった写真展があった
残された弟子たちは、先生に代わって、その写真展を開くことにした
会場の一番奥に飾るのは、遠藤が最後に選んだ一枚

写真展の前日
その一枚が盗まれた

容疑者は8人` }, { suspects: '容疑者リスト' }, { text: `誰かが生前の遠藤から、展示候補の写真について話を聞いていたようだ
だが、どうも話が引っかかる
君たちの力を貸してほしい
話を聞き、その場所に立ち、カメラを構えて確かめてくれ

犯人を探し出し、写真を取り戻してほしい` }] },
    { type: 'photo', name: 'メンバーとの写真', key: 'team', bg: 'building', button: '捜査を始める', parts: [{ text: `写真を探す仲間が揃ったら
捜査を始める前に、全員で一枚撮っておこう` }] },
    { type: 'story', name: '犯人からの手紙', bg: 'building', title: '作戦会議をしていると、一通の手紙が届いた', button: '問いに答える', parts: [{ letter: `写真を探しているみなさまへ

遠藤一会の最後の一枚は、私が持っています
傷つけるつもりはありません
大切に預かっています

みなさまにお願いがあります
ここに、いくつかの問いを用意しました
怪しいのは5人です
その5人が、遠藤一会の秘密を知っています
ひとつ答えるたびに、話を聞く相手と、向かう場所をお伝えします
その場所に立ち、みなさまの手で写真を撮ってください

すべての問いに答え、私のもとへたどり着いたなら、そのときは、本当のことをお話しします` }] },

    { type: 'puzzle', no: 1, person: 'shujin', bg: 'building' },
    { type: 'visit', person: 'shujin', bg: 'building' },
    { type: 'after', person: 'shujin', bg: 'building', button: '次の容疑者へ' },

    { type: 'puzzle', no: 2, person: 'deshi', bg: 'building' },
    { type: 'visit', person: 'deshi', bg: 'building' },
    { type: 'after', person: 'deshi', bg: 'building', button: '次の容疑者へ' },

    { type: 'photo', name: '写真を撮るミッション', key: 'walk', person: 'nakama', bg: 'street', button: '写真を見せる', meet: true, parts: [{ name: '昔の写真仲間', say: `話を聞きたい？　その前に、一枚撮ってきてくれないか
ここへ来るまでの道で、何人かで集まって、とびっきり楽しそうな写真を撮るんだ
若いころ、遠藤とよくやった遊びでね
着いたら、見せ合うんだよ` }] },
    { type: 'visit', person: 'nakama', bg: 'street', noMeet: true },
    { type: 'after', person: 'nakama', bg: 'street' },
    { type: 'story', name: '休憩', bg: 'street', button: '次の容疑者へ', parts: [{ text: `調査も進んできたし、そろそろ休憩しよう

調査再開の準備ができたら全員揃って次へ` }] },

    { type: 'puzzle', no: 3, person: 'kisha', bg: 'street' },
    { type: 'visit', person: 'kisha', bg: 'street' },
    { type: 'puzzle', no: 4, person: 'kisha', bg: 'street', why: '謎を解いて記者の話を聞こう', parts: [{ name: '遠藤を追っていた記者', say: `取材をしていて、気になる謎を見つけたんです
解いてもらえませんか` }] },
    { type: 'after', person: 'kisha', bg: 'street', button: '次の容疑者へ' },

    { type: 'puzzle', no: 5, person: 'shushuka', bg: 'street' },
    { type: 'photo', name: '心が動いた写真を撮るミッション', key: 'city', person: 'shushuka', bg: 'street', button: '写真を見せる', meet: true, parts: [{ name: '写真の収集家', say: `私の話を聞きたいのかね
それなら、街を歩いて、心が動いたものを一枚撮ってきてくれ
その写真を見せてもらえたら、続きを話そう` }] },
    { type: 'puzzle', no: 6, person: 'shushuka', bg: 'street', why: '謎を解いて収集家の話を聞こう', parts: [{ name: '写真の収集家', say: `これはいい
気に入ったよ
では、もうひとつ
この問いに答えられたら、写真の話をしよう` }] },
    { type: 'visit', person: 'shushuka', bg: 'street', noMeet: true },
    { type: 'after', person: 'shushuka', bg: 'street' },
    { type: 'story', name: '整理', bg: 'street', button: '次へ', parts: [{ text: `ふぅようやく5人の容疑者に話を聞くことができた、一度整理しようか

準備ができたら全員で次へ` }] },

    { type: 'story', name: '最後の問いの手紙', bg: 'building', title: '証言を整理していると一通の手紙が落ちているのに気づいた', button: '最後の問いに答える', parts: [{ letter: `みなさまへ

5人の話を聞き、すべての場所を訪ねてくださって、ありがとうございます

最後の問いです
これに答えてくださったら、遠藤一会の、大切な秘密をお話しします` }] },
    { type: 'puzzle', no: 7, bg: 'building', why: '謎を解いて遠藤の秘密を知ろう' },
    { type: 'story', name: '遠藤の秘密', bg: 'night', button: '次へ', parts: [
      { text: `アイマスク
目をおおい、光をさえぎるもの

晩年の遠藤一会は、` },
      { big: '目が、ほとんど見えていませんでした' },
      { text: `そのことを知る人は、ごくわずかです
彼が話した景色は、実際の景色と違っていることがありました` }] },

    { type: 'pick', name: '怪しい2人', bg: 'building', title: '誰が写真を盗んだのか', ask: '怪しいのは誰だ？', count: 2, answers: ['deshi', 'nakama'], button: 'この2人が怪しい',
      text: `写真と証言を振り返り、考えよう
怪しい人物が2人、浮かんでくるはずだ`,
      wrong: 'もう一度、写真と証言を振り返ってみよう' },
    { type: 'pick', name: '2人の釈明', bg: 'building', count: 1, who: ['nakama', 'deshi'], answers: ['deshi'], button: 'この人が犯人だ',
      parts: [{ name: '昔の写真仲間', say: `本当に俺じゃない！さっきはダブルピースって言ったがほんとは遠藤はVサインって言ってたんだ
Vが２つあるのに変だろって言ったらあいつ悲しそうな顔してたよ、、、` }, { name: '遠藤の一番弟子', say: `私は、最後の一枚を見ていません
先生から聞いた景色を、そのまま話しただけなんです` }],
      text: 'どちらが犯人か話し合って決めよう',
      wrongSay: { person: 'nakama', say: '何度言えばわかるんだ！私じゃないと言っているだろう！！', button: '戻る' } }, // 間違えたときに出る画面

    { type: 'story', name: '弟子の告白', enter: 'burst', bg: 'night', button: '次へ', parts: [{ name: '遠藤の一番弟子', say: `あの写真を盗んだのは、私です

目がほとんど見えなくなっても、毎朝カメラを持って街へ出る先生の背中が、私はずっと好きでした
あの一枚のせいで「遠藤一会は終わった」と言われるのだけは、耐えられなかった
泥棒と呼ばれるのは私でいい
先生には、最後まで偉大な写真家でいてほしかったんです

でも、飾らないことが本当に正しいのか、ずっと迷っていました
だから、あの手紙を出しました
問いに向き合い、街を歩いて写真を撮ってくれる、写真を心から好きな人になら、本当のことを話してみたいと思ったんです

最後の写真はこちらです` }] },
    { type: 'story', name: '写真が戻る', bg: 'night', button: '封筒を開ける', parts: [
      { image: 'images/last-photo.jpg?v=2', alt: '遠藤一会の最後の一枚「扇型の窓」。ピントが合っていない、昼の東京駅の丸屋根と窓の写真' },
      { envelope: true },
      { text: `写真を受け取ったとき、額の裏から一通の封筒が落ちた
弟子の名前が書かれている` }] },
    // 画面に出るのは hand の画像。文章を変えたら画像も作り直す
    { type: 'story', name: '遠藤の手紙', bg: 'night', button: '翌日', parts: [{ letter: `この写真を見て、君は困っているだろうね
ピントが合っていないことは、
わかっていたよ

目が見えなくなっても、撮りたい気持ちは少しも消えなかった
この一枚を撮った日は、風が気持ちよくて、隣で君の笑い声が聞こえた
それが嬉しくて、思わずシャッターを切ったんだ

写真は、きれいに撮ることがすべてじゃない
うまく撮れたかどうかより、何に心が動いたか
あとで見返したとき、その日の気持ちまで思い出せるなら、それはいい写真なんだよ
そのことを伝えたくて、最後にこの一枚を選んだんだ

笑われたってかまわない
胸を張って飾ってくれ
私の目になってくれて、ありがとう`, from: '遠藤 一会', hand: 'images/endo-letter.webp' }] },
    { type: 'story', name: '翌日', bg: 'morning', button: '写真展に入る', parts: [{ text: `写真を愛する人たちのために写真展の準備を急いで進めた関係者たち
完成した写真展を見にいこう` }] },
    { type: 'show', name: '写真展', enter: 'warm', title: 'シャッターの理由', bg: 'gallery',
      text: `盗まれた一枚は、会場の一番奥に戻った
その隣には、今日あなたが撮った写真が並んでいる

うまく撮れたかどうかは関係ない
今日、何に心が動いたか
大事な今を思い出せるなら、それがいい写真なのかもしれない`,
      // 遠藤の写真7枚。写真展の最初に、小さめに 2枚・3枚・2枚 と飾る
      works: [
        { src: 'images/endo-gin.jpg', caption: '遠藤 一会\n銀の人' },
        { src: 'images/endo-sakana.jpg', caption: '遠藤 一会\nゆれる魚' },
        { src: 'images/endo-kujira.jpg', caption: '遠藤 一会\nクジラのVサイン' },
        { src: 'images/endo-nanohana.jpg', caption: '遠藤 一会\n冬のなのはな' },
        { src: 'images/endo-sakuranbo.jpg', caption: '遠藤 一会\nさくらんぼ' },
        { src: 'images/endo-hinata.jpg', caption: '遠藤 一会\nひなた' },
        { src: 'images/endo-kumo.jpg', caption: '遠藤 一会\n雲' },
      ],
      last: { src: 'images/last-photo.jpg?v=2', caption: '遠藤 一会\n扇型の窓' }, walk: 'とびっきり楽しそうな一枚', city: '心が動いた一枚', team: '写真を愛する人たち', button: '記念の一枚を作る' },
    { type: 'card', name: '記念の一枚', bg: 'night', team: 'images/team.jpg' },
  ],
};
