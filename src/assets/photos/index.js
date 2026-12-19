import banpo from './banpo.jpg'
import chenci from './chenci.jpg'
import chengde from './chengde.jpg'
import chengyang from './chengyang.jpg'
import dayanta from './dayanta.jpg'
import foguang from './foguang.jpg'
import hemudu from './hemudu.jpg'
import goguryeo from './goguryeo.jpg'
import jiaolou from './jiaolou.jpg'
import leshan from './leshan.jpg'
import mogao from './mogao.jpg'
import nanchan from './nanchan.jpg'
import potala from './potala.jpg'
import qufu from './qufu.jpg'
import shaolin from './shaolin.jpg'
import songzanlin from './songzanlin.jpg'
import suzhou from './suzhou.jpg'
import tiantan from './tiantan.jpg'
import tulou from './tulou.jpg'
import yinxu from './yinxu.jpg'
import yungang from './yungang.jpg'
import zhongshan from './zhongshan_mausoleum.jpg'
import brushPatch from '../brush-patch.svg'
import glyphFoguang from '../glyphs/foguang.svg'
import glyphPotala from '../glyphs/potala.svg'
import glyphTulou from '../glyphs/tulou.svg'
import glyphSuzhou from '../glyphs/suzhou.svg'
import glyphYungang from '../glyphs/yungang.svg'
import glyphMogao from '../glyphs/mogao.svg'
import glyphDayanta from '../glyphs/dayanta.svg'
import glyphQufu from '../glyphs/qufu.svg'
import glyphTiantan from '../glyphs/tiantan.svg'
import glyphChenci from '../glyphs/chenci.svg'
import glyphChengyang from '../glyphs/chengyang.svg'
import glyphChengde from '../glyphs/chengde.svg'
import glyphLeshan from '../glyphs/leshan.svg'
import glyphJiaolou from '../glyphs/jiaolou.svg'
import glyphNanchan from '../glyphs/nanchan.svg'
import glyphShaolin from '../glyphs/shaolin.svg'
import glyphSongzanlin from '../glyphs/songzanlin.svg'
import glyphBanpo from '../glyphs/banpo.svg'
import glyphHemudu from '../glyphs/hemudu.svg'
import glyphGoguryeo from '../glyphs/goguryeo.svg'
import glyphYinxu from '../glyphs/yinxu.svg'
import glyphZhongshan from '../glyphs/zhongshan.svg'
import provTianjinDule from './provinces/tianjin_duletemple.jpg'
import provLiaoningShenyang from './provinces/shenyang_palace.jpg'
import provNeimengguDazhao from './provinces/neimenggu_dazhaotemple.jpg'
import provJilinChangbai from './provinces/jilin_changbai.jpg'
import provHeilongjiangSophia from './provinces/heilongjiang_sophia.jpg'
import provShanghaiYuyuan from './provinces/shanghai_yuyuan.jpg'
import provZhejiangLingyin from './provinces/lingyin.jpg'
import provAnhuiXidi from './provinces/anhui_xidi.jpg'
import provJiangxiTengwang from './provinces/jiangxi_tengwang.jpg'
import provHubeiWudang from './provinces/hubei_wudang.jpg'
import provHunanYueyang from './provinces/hunan_yueyang.jpg'
import provHainanWugongci from './provinces/hainan_wugongci.jpg'
import provChongqingDazu from './provinces/chongqing_dazu.jpg'
import provGuizhouHailongtun from './provinces/guizhou_hailongtun.jpg'
import provQinghaiKumbum from './provinces/qinghai_kumbum.jpg'
import provNingxiaXixia from './provinces/ningxia_xixia.jpg'
import provXinjiangJiaohe from './provinces/xinjiang_jiaohe.jpg'
import provHongkongHarbour from './provinces/hongkong_harbour.jpg'
import provMacauStPaul from './provinces/macau_stpaul.jpg'
import provTaiwanMuseum from './provinces/taiwan_museum.jpg'

/**
 * 实景照片均取自 Wikimedia Commons，仅作教学展示。
 * 具体作者与许可请在 file 对应的 Commons 文件页查看（sourceUrl）。
 */
export const HERITAGE_PHOTOS = {
  banpo: {
    src: banpo,
    glyph: '舍',
    title: '半坡遗址房屋基址',
    place: '陕西---西安',
    caption: '新石器时代半坡聚落的房屋基址，半地穴式营造方式的实物见证。',
    file: 'Building House ...6000 years old (8660185541).jpg',
    license: 'CC BY 2.0',
    artist: 'momo from Hong Kong',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Building_House_...6000_years_old_(8660185541).jpg'
  },
  chenci: {
    src: chenci,
    glyph: '祠',
    title: '陈家祠',
    place: '广东---广州',
    caption: '岭南祠堂建筑，木雕、石雕、砖雕与陶塑集于一体。',
    file: 'Chen_Clan_Ancestral_Hall_2025.06_03.jpg'
  },
  chengde: {
    src: chengde,
    glyph: '庄',
    title: '避暑山庄',
    place: '河北---承德',
    caption: '清代皇家园林，湖洲、洲岛与借景手法相融。',
    file: 'Chengde_Mountain_Resort_4.jpg'
  },
  chengyang: {
    src: chengyang,
    glyph: '桥',
    title: '程阳永济桥',
    place: '广西---三江',
    caption: '侗族风雨桥，木构廊桥与楼亭结合的营造杰作。',
    file: 'Chengyang_Yongji_wind-and-rain_bridge.jpg'
  },
  dayanta: {
    src: dayanta,
    glyph: '塔',
    title: '大雁塔',
    place: '陕西---西安',
    caption: '唐代楼阁式砖塔，古都长安的地标。',
    file: 'Giant_Wild_Goose_2.jpg'
  },
  jiaolou: {
    src: jiaolou,
    glyph: '角',
    title: '故宫角楼',
    place: '北京---北京',
    caption: '紫禁城角楼，三重檐十字脊屋顶，宫城防御与礼制建筑结合。',
    file: 'Corner Tower of the Forbidden City, Beijing.jpg',
    license: 'CC BY-SA 4.0',
    artist: 'ZhengZhou',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Corner_Tower_of_the_Forbidden_City,_Beijing.jpg'
  },
  foguang: {
    src: foguang,
    glyph: '佛',
    title: '佛光寺东大殿',
    place: '山西---五台',
    caption: '现存规模最大的唐代木构建筑之一，斗栱雄大、出檐深远。',
    file: 'Foguang_Temple_9.JPG'
  },
  leshan: {
    src: leshan,
    glyph: '乐',
    title: '乐山大佛',
    place: '四川---乐山',
    caption: '依山开凿的唐代摩崖石刻造像，通高七十余米。',
    file: 'Leshan_Buddha_Statue_View.JPG'
  },
  mogao: {
    src: mogao,
    glyph: '窟',
    title: '莫高窟',
    place: '甘肃---敦煌',
    caption: '丝绸之路上的石窟艺术宝库。',
    file: 'Mogao_Caves.jpg'
  },
  nanchan: {
    src: nanchan,
    glyph: '禅',
    title: '南禅寺大殿',
    place: '山西---五台',
    caption: '现存最早的唐代木构建筑之一，建于唐建中三年（782）。',
    file: 'Nanchan_Temple_1.JPG'
  },
  potala: {
    src: potala,
    glyph: '宫',
    title: '布达拉宫',
    place: '西藏---拉萨',
    caption: '依红山而建的高原宫堡式建筑群。',
    file: 'Potala_Palace_-_Lhasa,_Tibet_-_40836627685.jpg'
  },
  qufu: {
    src: qufu,
    glyph: '庙',
    title: '曲阜孔庙',
    place: '山东---曲阜',
    caption: '中国古代规模最大的孔庙建筑群，官式建筑典范。',
    file: 'Qufu_Confucian_Temple_49189-Qufu_(49055643376).jpg'
  },
  shaolin: {
    src: shaolin,
    glyph: '寺',
    title: '少林寺',
    place: '河南---登封',
    caption: '嵩山脚下禅宗祖庭，常住院、塔林等古建成群。',
    file: 'Shaolin_Temple_(10199415716).jpg'
  },
  songzanlin: {
    src: songzanlin,
    glyph: '松',
    title: '松赞林寺',
    place: '云南---香格里拉',
    caption: '滇西北藏传佛教寺院建筑群，依山层叠。',
    file: 'Songzanlin_Monastery_front_area_2.JPG'
  },
  suzhou: {
    src: suzhou,
    glyph: '园',
    title: '拙政园',
    place: '江苏---苏州',
    caption: '江南园林代表，水石相映、廊桥曲折。',
    file: "Humble_Administrator's_Garden_in_Suzhou,_China_(2015)_-_11.JPG"
  },
  tiantan: {
    src: tiantan,
    glyph: '坛',
    title: '天坛',
    place: '北京',
    caption: '明清皇家祭天礼制建筑群，祈年殿与圜丘是其核心。',
    file: 'Temple_of_Heaven-Pekin-Beijing-China5685.JPG'
  },
  tulou: {
    src: tulou,
    glyph: '楼',
    title: '田螺坑土楼群',
    place: '福建---南靖',
    caption: '客家土楼，“四菜一汤”式聚落布局，防御与聚居合一。',
    file: 'Snail_pit_tulou.jpg'
  },
  yungang: {
    src: yungang,
    glyph: '云',
    title: '云冈石窟',
    place: '山西---大同',
    caption: '北魏皇家石窟，中西文化交流的佛教造像群。',
    file: 'Yungang2.jpg'
  },
  hemudu: {
    src: hemudu,
    glyph: '榭',
    title: '河姆渡遗址干栏式建筑基址',
    place: '浙江---余姚',
    caption: '河姆渡聚落干栏式木构建筑基址，反映南方史前木构营造传统。',
    file: '2023-03-18 河姆渡遗址发掘现场 02.jpg',
    license: 'CC BY-SA 4.0',
    artist: '源義信',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:2023-03-18_河姆渡遗址发掘现场_02.jpg'
  },
  goguryeo: {
    src: goguryeo,
    glyph: '城',
    title: '高句丽王城宫殿遗址',
    place: '吉林---集安',
    caption: '高句丽王城宫殿建筑的考古基址，山城与宫殿制度的重要见证。',
    file: 'Palace ruins in the Goguryeo ruins park.jpg',
    license: 'CC BY-SA 4.0',
    artist: 'Prcshaw',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Palace_ruins_in_the_Goguryeo_ruins_park.jpg'
  },
  yinxu: {
    src: yinxu,
    glyph: '殿',
    title: '殷墟宫殿宗庙遗址基址',
    place: '河南---安阳',
    caption: '商代晚期王都宫殿宗庙区的夯土基址，见证都邑规划与高台营造。',
    file: 'Yinxu Palace Foundation (45144971564).jpg',
    license: 'CC0',
    artist: 'Gary Todd',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Yinxu_Palace_Foundation_(45144971564).jpg'
  },
  zhongshan: {
    src: zhongshan,
    glyph: '陵',
    title: '中山陵祭堂',
    place: '江苏---南京',
    caption: '孙中山先生陵寝，近代中西合璧的纪念建筑群。',
    file: 'Sun Zhongshan (Dr. Sun Yat-sen) Mausoleum (10151176213).jpg',
    license: 'CC0',
    artist: 'Gary Todd',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Sun_Zhongshan_(Dr._Sun_Yat-sen)_Mausoleum_(10151176213).jpg'
  }
}

export const GLYPH_SHAPES = {
  foguang: glyphFoguang,
  potala: glyphPotala,
  tulou: glyphTulou,
  suzhou: glyphSuzhou,
  yungang: glyphYungang,
  mogao: glyphMogao,
  dayanta: glyphDayanta,
  qufu: glyphQufu,
  tiantan: glyphTiantan,
  chenci: glyphChenci,
  chengyang: glyphChengyang,
  chengde: glyphChengde,
  leshan: glyphLeshan,
  jiaolou: glyphJiaolou,
  nanchan: glyphNanchan,
  shaolin: glyphShaolin,
  songzanlin: glyphSongzanlin,
  banpo: glyphBanpo,
  hemudu: glyphHemudu,
  goguryeo: glyphGoguryeo,
  yinxu: glyphYinxu,
  zhongshan: glyphZhongshan,
  brush: brushPatch
}

const GLYPH_SHAPE_BY_TITLE = {
  '佛光寺东大殿': 'foguang',
  '布达拉宫': 'potala',
  '田螺坑土楼群': 'tulou',
  '拙政园': 'suzhou',
  '云冈石窟': 'yungang',
  '莫高窟': 'mogao',
  '大雁塔': 'dayanta',
  '曲阜孔庙': 'qufu',
  '天坛': 'tiantan',
  '陈家祠': 'chenci',
  '程阳永济桥': 'chengyang',
  '避暑山庄': 'chengde',
  '乐山大佛': 'leshan',
  '故宫角楼': 'jiaolou',
  '南禅寺大殿': 'nanchan',
  '少林寺': 'shaolin',
  '松赞林寺': 'songzanlin',
  '半坡遗址房屋基址': 'banpo',
  '河姆渡遗址干栏式建筑基址': 'hemudu',
  '高句丽王城宫殿遗址': 'goguryeo',
  '殷墟宫殿宗庙遗址基址': 'yinxu',
  '中山陵祭堂': 'zhongshan'
}

export const glyphShapeOf = (photo) => GLYPH_SHAPE_BY_TITLE[photo?.title] || 'brush'
export const glyphShapeSrc = (photo) => GLYPH_SHAPES[glyphShapeOf(photo)]

/** 省级名录配图：与 14 个既有遗产实景图及 20 张新增图组成 34 套唯一图片，避免跨省重复。 */
const PROVINCE_ONLY_PHOTOS = {
  tianjin_duletemple: {
    src: provTianjinDule, title: '独乐寺', place: '天津---蓟州', file: 'Dule Temple 1.jpg',
    license: 'CC BY-SA 4.0', artist: 'EditQ',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Dule_Temple_1.jpg'
  },
  neimenggu_dazhaotemple: {
    src: provNeimengguDazhao, title: '大召寺', place: '内蒙古---呼和浩特', file: 'Dazhao Temple 20230730.jpg',
    license: 'CC BY 4.0', artist: 'Huangdan2060',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Dazhao_Temple_20230730.jpg'
  },
  shenyang: {
    src: provLiaoningShenyang, title: '沈阳故宫', place: '辽宁---沈阳',
    file: 'Shenyang Imperial Palace Museum 24361-Shenyang (49052231206).jpg',
    license: 'CC BY 2.0', artist: 'xiquinhosilva',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Shenyang_Imperial_Palace_Museum_24361-Shenyang_(49052231206).jpg'
  },
  jilin_changbai: {
    src: provJilinChangbai, title: '长白山天池', place: '吉林---长白山', file: 'Tianchi Changbai.JPG',
    license: 'CC BY-SA 3.0', artist: 'Wang65',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Tianchi_Changbai.JPG'
  },
  heilongjiang_sophia: {
    src: provHeilongjiangSophia, title: '圣索菲亚教堂', place: '黑龙江---哈尔滨', file: 'Saint Sophia Cathedral, Harbin 06.01.2026.jpg',
    license: 'CC BY-SA 4.0', artist: 'SmallSonMarex',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Saint_Sophia_Cathedral,_Harbin_06.01.2026.jpg'
  },
  shanghai_yuyuan: {
    src: provShanghaiYuyuan, title: '豫园', place: '上海---黄浦', file: 'Shanghai - Yu Garden - 0035.jpg',
    license: 'CC BY-SA 3.0', artist: 'DerFussi',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Shanghai_-_Yu_Garden_-_0035.jpg'
  },
  lingyin: {
    src: provZhejiangLingyin, title: '灵隐寺药师殿', place: '浙江---杭州',
    file: 'Lingyin Temple, Hangzhou 20161003.jpg',
    license: 'CC BY-SA 4.0', artist: 'Tyg728',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Lingyin_Temple,_Hangzhou_20161003.jpg'
  },
  anhui_xidi: {
    src: provAnhuiXidi, title: '西递村', place: '安徽---黟县', file: 'Xidi - 02.JPG',
    license: 'Public domain', artist: 'Anna Frodesiak',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Xidi_-_02.JPG'
  },
  jiangxi_tengwang: {
    src: provJiangxiTengwang, title: '滕王阁', place: '江西---南昌', file: 'Pavilion of Prince Teng, Nanchang, China1.jpg',
    license: 'CC BY 2.5', artist: 'Sherbet',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Pavilion_of_Prince_Teng,_Nanchang,_China1.jpg'
  },
  hubei_wudang: {
    src: provHubeiWudang, title: '武当山', place: '湖北---十堰', file: 'Wudangshan 2003 10.jpg',
    license: 'Public domain', artist: '—',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Wudangshan_2003_10.jpg'
  },
  hunan_yueyang: {
    src: provHunanYueyang, title: '岳阳楼', place: '湖南---岳阳', file: 'Frontal view of Yueyang Tower, Hunan, China1.jpg',
    license: 'CC0', artist: 'Huangdan2060',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Frontal_view_of_Yueyang_Tower,_Hunan,_China1.jpg'
  },
  hainan_wugongci: {
    src: provHainanWugongci, title: '五公祠', place: '海南---海口', file: 'Five officials haikou 2010 01.jpg',
    license: 'CC BY-SA 3.0', artist: 'Rolfmueller',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Five_officials_haikou_2010_01.jpg'
  },
  chongqing_dazu: {
    src: provChongqingDazu, title: '大足石刻', place: '重庆---大足', file: 'Dazu Rock Carvings (China) (33238216845).jpg',
    license: 'CC BY-SA 2.0', artist: 'Dr. Hans-Günter Wagner',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Dazu_Rock_Carvings_(China)_(33238216845).jpg'
  },
  guizhou_hailongtun: {
    src: provGuizhouHailongtun, title: '海龙屯', place: '贵州---遵义', file: 'Hailongtun Tusi Fortress (54393914287).jpg',
    license: 'CC BY 2.0', artist: 'xiquinhosilva',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Hailongtun_Tusi_Fortress_(54393914287).jpg'
  },
  qinghai_kumbum: {
    src: provQinghaiKumbum, title: '塔尔寺', place: '青海---西宁', file: 'A Temple in Kumbum Monastery.jpg',
    license: 'CC BY-SA 4.0', artist: 'Charlie fong',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:A_Temple_in_Kumbum_Monastery.jpg'
  },
  ningxia_xixia: {
    src: provNingxiaXixia, title: '西夏王陵', place: '宁夏---银川', file: 'Western Xia mausoleums 29.jpg',
    license: 'CC BY-SA 4.0', artist: 'Thebrainchamber1',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Western_Xia_mausoleums_29.jpg'
  },
  xinjiang_jiaohe: {
    src: provXinjiangJiaohe, title: '交河故城', place: '新疆---吐鲁番', file: 'Jiaohe ruins.jpg',
    license: 'CC BY-SA 4.0', artist: 'Sharonkuei',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Jiaohe_ruins.jpg'
  },
  hongkong_harbour: {
    src: provHongkongHarbour, title: '维多利亚港', place: '香港', file: 'Hong Kong Night Skyline.jpg',
    license: 'CC BY-SA 3.0', artist: 'Base64, retouched by CarolSpears',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Hong_Kong_Night_Skyline.jpg'
  },
  macau_stpaul: {
    src: provMacauStPaul, title: '大三巴牌坊', place: '澳门', file: "Ruins of St. Paul's - Macau (2017).jpg",
    license: 'CC BY-SA 4.0', artist: 'Thom Devereux',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Ruins_of_St._Paul%27s_-_Macau_(2017).jpg'
  },
  taiwan_museum: {
    src: provTaiwanMuseum, title: '台北故宫博物院', place: '台湾---台北', file: 'Taipei Taiwan National-Palace-Museum-01.jpg',
    license: 'CC BY-SA 3.0', artist: 'CEphoto, Uwe Aranas',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Taipei_Taiwan_National-Palace-Museum-01.jpg'
  }
}

const PHOTO_ORDER = [
  'foguang', 'potala', 'tulou', 'suzhou', 'yungang', 'mogao',
  'dayanta', 'qufu', 'tiantan', 'chenci', 'chengyang', 'chengde',
  'leshan', 'jiaolou', 'nanchan', 'shaolin', 'songzanlin', 'banpo',
  'hemudu', 'goguryeo', 'yinxu', 'zhongshan'
]

export const PHOTO_LIST = [
  ...PHOTO_ORDER,
  ...Object.keys(HERITAGE_PHOTOS).filter((key) => !PHOTO_ORDER.includes(key))
].map((key) => {
  const photo = HERITAGE_PHOTOS[key]
  return {
    ...photo,
    sourceUrl: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(photo.file.replace(/ /g, '_'))}`
  }
})

/** 聚类 ID → 代表性实景照片（兜底；优先按聚类名称匹配，避免重算后 ID 漂移） */
export const CLUSTER_PHOTO_KEYS = {
  0: 'chenci',
  1: 'zhongshan',
  2: 'hemudu',
  3: 'tulou',
  4: 'suzhou',
  5: 'shaolin',
  6: 'qufu',
  7: 'yinxu',
  8: 'potala',
  9: 'nanchan',
  10: 'banpo',
  11: 'foguang',
  12: 'chengde',
  13: 'dayanta',
  14: 'mogao',
  15: 'songzanlin',
  16: 'leshan',
  17: 'goguryeo'
}

/** 聚类名称 → 代表性实景照片（当前 k=18 的稳定映射）。 */
export const CLUSTER_PHOTO_BY_NAME = {
  '华南-岭南建筑': 'chenci',
  '华东-近现代史迹': 'zhongshan',
  '华东-江南水乡': 'suzhou',
  '华东-史前遗址': 'hemudu',
  '华东-江南水乡-2': 'tulou',
  '华中-中原官式': 'shaolin',
  '华中-古遗址-2': 'qufu',
  '华中-古遗址': 'yinxu',
  '青藏-高原藏建': 'potala',
  '华北-官式建筑-2': 'nanchan',
  '华北-史前遗址': 'banpo',
  '华北-官式建筑': 'foguang',
  '华北-史前遗址-2': 'chengde',
  '西北-西北古遗址': 'mogao',
  '西北-西北古建': 'dayanta',
  '西南-西南民族建筑': 'songzanlin',
  '西南-石窟石刻': 'leshan',
  '东北-古遗址': 'goguryeo'
}

export const PROVINCE_PHOTO_KEYS = {
  北京: 'tiantan',
  天津: 'tianjin_duletemple',
  河北: 'chengde',
  山西: 'foguang',
  内蒙古: 'neimenggu_dazhaotemple',
  辽宁: 'shenyang',
  吉林: 'jilin_changbai',
  黑龙江: 'heilongjiang_sophia',
  上海: 'shanghai_yuyuan',
  江苏: 'suzhou',
  浙江: 'lingyin',
  安徽: 'anhui_xidi',
  福建: 'tulou',
  江西: 'jiangxi_tengwang',
  山东: 'qufu',
  河南: 'shaolin',
  湖北: 'hubei_wudang',
  湖南: 'hunan_yueyang',
  广东: 'chenci',
  广西: 'chengyang',
  海南: 'hainan_wugongci',
  重庆: 'chongqing_dazu',
  四川: 'leshan',
  贵州: 'guizhou_hailongtun',
  云南: 'songzanlin',
  西藏: 'potala',
  陕西: 'dayanta',
  甘肃: 'mogao',
  青海: 'qinghai_kumbum',
  宁夏: 'ningxia_xixia',
  新疆: 'xinjiang_jiaohe',
  香港: 'hongkong_harbour',
  澳门: 'macau_stpaul',
  台湾: 'taiwan_museum'
}

const PROVINCE_PHOTOS = { ...HERITAGE_PHOTOS, ...PROVINCE_ONLY_PHOTOS }

/** 兼容“西藏自治区/香港特别行政区”等全称，统一还原为省级简称。 */
const normalizeProvince = (province) => {
  let name = String(province || '').trim()
  const suffixes = ['维吾尔自治区', '壮族自治区', '回族自治区', '特别行政区', '自治区', '省', '市']
  for (const suffix of suffixes) {
    if (name.endsWith(suffix)) {
      name = name.slice(0, -suffix.length)
      break
    }
  }
  return name
}

export const clusterPhoto = (cluster) =>
  HERITAGE_PHOTOS[CLUSTER_PHOTO_BY_NAME[cluster?.clusterName] || CLUSTER_PHOTO_KEYS[cluster?.clusterId]] ||
  HERITAGE_PHOTOS.foguang

export const provincePhoto = (province) => {
  const key = PROVINCE_PHOTO_KEYS[normalizeProvince(province)]
  return PROVINCE_PHOTOS[key] || HERITAGE_PHOTOS.foguang
}

export const pointPhoto = (point) => {
  const period = point?.period || ''
  if (period === '旧石器时代' || period === '新石器时代') return HERITAGE_PHOTOS.banpo
  const type = point?.type || ''
  if (type.includes('石窟') || type.includes('石刻')) {
    const province = String(point?.province || '')
    if (['甘肃', '新疆', '宁夏'].some((p) => province.startsWith(p))) return HERITAGE_PHOTOS.mogao
    if (['浙江', '江苏', '上海'].some((p) => province.startsWith(p))) return HERITAGE_PHOTOS.yungang
    if (['四川', '重庆', '云南', '贵州'].some((p) => province.startsWith(p))) return HERITAGE_PHOTOS.leshan
    return HERITAGE_PHOTOS.yungang
  }
  return provincePhoto(point?.province)
}
