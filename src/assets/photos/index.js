import banpo from './banpo.jpg'
import chenci from './chenci.jpg'
import chengde from './chengde.jpg'
import chengyang from './chengyang.jpg'
import dayanta from './dayanta.jpg'
import feilaifeng from './feilaifeng.jpg'
import foguang from './foguang.jpg'
import hemudu from './hemudu.jpg'
import hongshan from './hongshan.jpg'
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

/**
 * 实景照片均取自 Wikimedia Commons，仅作教学展示。
 * 具体作者与许可请在 file 对应的 Commons 文件页查看（sourceUrl）。
 */
export const HERITAGE_PHOTOS = {
  banpo: {
    src: banpo,
    glyph: '陶',
    title: '半坡遗址出土陶器',
    place: '陕西---西安',
    caption: '新石器时代仰韶文化，半坡遗址出土的彩陶器物。',
    file: 'Banpo_bowl.jpg'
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
  feilaifeng: {
    src: feilaifeng,
    glyph: '像',
    title: '飞来峰造像',
    place: '浙江---杭州',
    caption: '江南石窟造像代表，五代至元代造像荟萃。',
    file: 'Buddha_carvings_in_Feilai_Feng_Caves.jpg'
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
    glyph: '灶',
    title: '河姆渡文化陶灶',
    place: '浙江---余姚',
    caption: '新石器时代河姆渡文化陶灶，河姆渡遗址出土，现藏浙江省博物馆。',
    file: 'Pottery_stove_from_the_Hemudu_culture(Neolithic)_in_Zhejiang_Museum.JPG'
  },
  hongshan: {
    src: hongshan,
    glyph: '龙',
    title: '红山文化玉猪龙',
    place: '辽宁---朝阳',
    caption: '新石器时代红山文化玉猪龙，红山先民礼制与信仰的象征。',
    file: 'Cultura_di_hongshan_(neolitico),_oggetto_rituale_zhulong_(dragone-maiale)_in_nefrite,_da_lianing,_3500_ac._ca.JPG'
  },
  yinxu: {
    src: yinxu,
    glyph: '殷',
    title: '殷墟世界文化遗产碑',
    place: '河南---安阳',
    caption: '商代晚期都城遗址，甲骨文与青铜文明的重要见证。',
    file: 'Yinxu_Royal_Tombs_(53565240593).jpg'
  }
}

const PHOTO_ORDER = [
  'foguang', 'potala', 'tulou', 'suzhou', 'yungang', 'mogao',
  'dayanta', 'qufu', 'tiantan', 'chenci', 'chengyang', 'chengde',
  'leshan', 'feilaifeng', 'nanchan', 'shaolin', 'songzanlin', 'banpo',
  'hemudu', 'hongshan', 'yinxu'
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
  1: 'suzhou',
  2: 'hemudu',
  3: 'tulou',
  4: 'feilaifeng',
  5: 'shaolin',
  6: 'qufu',
  7: 'yinxu',
  8: 'potala',
  9: 'nanchan',
  10: 'banpo',
  11: 'foguang',
  12: 'chengde',
  13: 'mogao',
  14: 'dayanta',
  15: 'songzanlin',
  16: 'leshan',
  17: 'hongshan'
}

/** 聚类名称 → 代表性实景照片（当前 k=18 的稳定映射）。 */
export const CLUSTER_PHOTO_BY_NAME = {
  '华南-岭南建筑': 'chenci',
  '华东-江南水乡': 'suzhou',
  '华东-史前遗址': 'hemudu',
  '华东-江南水乡-2': 'tulou',
  '华东-史前遗址-2': 'feilaifeng',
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
  '东北-古遗址': 'hongshan'
}

export const PROVINCE_PHOTO_KEYS = {
  北京: 'tiantan',
  天津: 'tiantan',
  河北: 'chengde',
  山西: 'foguang',
  内蒙古: 'yungang',
  辽宁: 'chengde',
  吉林: 'chengde',
  黑龙江: 'chengde',
  上海: 'suzhou',
  江苏: 'suzhou',
  浙江: 'feilaifeng',
  安徽: 'suzhou',
  福建: 'tulou',
  江西: 'suzhou',
  山东: 'qufu',
  河南: 'shaolin',
  湖北: 'qufu',
  湖南: 'qufu',
  广东: 'chenci',
  广西: 'chengyang',
  海南: 'chenci',
  重庆: 'leshan',
  四川: 'leshan',
  贵州: 'chengyang',
  云南: 'songzanlin',
  西藏: 'potala',
  陕西: 'dayanta',
  甘肃: 'mogao',
  青海: 'potala',
  宁夏: 'dayanta',
  新疆: 'mogao'
}

const findPhoto = (key) => HERITAGE_PHOTOS[key] || HERITAGE_PHOTOS.foguang

export const clusterPhoto = (cluster) =>
  HERITAGE_PHOTOS[CLUSTER_PHOTO_BY_NAME[cluster?.clusterName] || CLUSTER_PHOTO_KEYS[cluster?.clusterId]] ||
  HERITAGE_PHOTOS.foguang

export const provincePhoto = (province) => findPhoto(PROVINCE_PHOTO_KEYS[String(province || '').replace(/[省市]$/, '')])

export const pointPhoto = (point) => {
  const period = point?.period || ''
  if (period === '旧石器时代' || period === '新石器时代') return HERITAGE_PHOTOS.banpo
  const type = point?.type || ''
  if (type.includes('石窟') || type.includes('石刻')) {
    const province = String(point?.province || '')
    if (['甘肃', '新疆', '宁夏'].some((p) => province.startsWith(p))) return HERITAGE_PHOTOS.mogao
    if (['浙江', '江苏', '上海'].some((p) => province.startsWith(p))) return HERITAGE_PHOTOS.feilaifeng
    if (['四川', '重庆', '云南', '贵州'].some((p) => province.startsWith(p))) return HERITAGE_PHOTOS.leshan
    return HERITAGE_PHOTOS.yungang
  }
  return provincePhoto(point?.province)
}
