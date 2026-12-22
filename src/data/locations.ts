export type ZoneId = 'front' | 'center' | 'left' | 'right';

export interface ZoneMeta {
  id: ZoneId;
  label: string;
  accent: string;
  dotColor: string;
}

export interface MapLocation {
  id: string;
  name: string;
  zone: ZoneId;
  description: string;
  /** World coordinates of the anchor point for the floating label (x, y, z) */
  position: [number, number, number];
  /** Offset from position for camera look-at target */
  targetOffset?: [number, number, number];
  /** Desired camera position relative to target when zooming in */
  cameraOffset: [number, number, number];
  /** Height above ground for the floating label pill */
  labelHeight: number;
  /** Whether to show this label by default on wide overview to prevent overlap */
  primary?: boolean;
}

export const ZONES: ZoneMeta[] = [
  {
    id: 'front',
    label: 'ด้านหน้า (ทิศใต้)',
    accent: '#b45309',
    dotColor: '#f59e0b',
  },
  {
    id: 'center',
    label: 'โซนกลาง',
    accent: '#be185d',
    dotColor: '#ec4899',
  },
  {
    id: 'left',
    label: 'โซนซ้าย',
    accent: '#15803d',
    dotColor: '#22c55e',
  },
  {
    id: 'right',
    label: 'โซนขวา',
    accent: '#0369a1',
    dotColor: '#0ea5e9',
  },
];

export const DEFAULT_CAMERA = {
  position: [0, 38, 56] as [number, number, number],
  target: [-1, 1, 0] as [number, number, number],
};

/**
 * Spatial coordinates aligned faithfully with the reference layout map
 * of Phayao College of Agriculture and Technology (วิทยาลัยเกษตรและเทคโนโลยีพะเยา).
 * Coordinate convention: -X = Left (West), +X = Right (East), -Z = Top (North), +Z = Front (South).
 */
export const MAP_LOCATIONS: MapLocation[] = [
  // Front / South
  {
    id: 'entrance-sign',
    name: 'ป้ายทางเข้า',
    zone: 'front',
    description:
      'ซุ้มประตูอิฐแดงและรั้วเหล็กดัด ทางเข้าหลักวิทยาลัยเกษตรและเทคโนโลยีพะเยา พร้อมป้ายชื่อและโคมไฟต้อนรับยามค่ำคืน',
    position: [-5, 0, 18.2],
    targetOffset: [0, 2.5, 0],
    cameraOffset: [0, 6.5, 16],
    labelHeight: 6.4,
    primary: true,
  },
  {
    id: 'fence',
    name: 'รั้วซ้ายขวา',
    zone: 'front',
    description:
      'รั้วไม้ระแนงรอบพื้นที่ด้านหน้าทางทิศใต้ยาวโค้งไปทางทิศตะวันออก ประดับด้วยพุ่มไม้และดอกไม้สีสันสดใส',
    position: [10, 0, 18.2],
    targetOffset: [0, 1.2, 0],
    cameraOffset: [4, 7.5, 15],
    labelHeight: 3.6,
    primary: false,
  },
  {
    id: 'learning-center',
    name: 'ศูนย์การเรียนรู้เศรษฐกิจพอเพียง',
    zone: 'front',
    description:
      'ลานต้อนรับและป้ายหลักของศูนย์การเรียนรู้เศรษฐกิจพอเพียง จุดเริ่มต้นการเรียนรู้เกษตรอินทรีย์และวิถีพอเพียง',
    position: [-5, 0, 13.6],
    targetOffset: [0, 1.6, 0],
    cameraOffset: [8, 7.5, 11],
    labelHeight: 4.5,
    primary: true,
  },

  // Center Zone
  {
    id: 'coral-vine-arch',
    name: 'ซุ้มพวงชมพู',
    zone: 'center',
    description:
      'ซุ้มไม้ประดับดอกพวงชมพูสีชมพูสดใส เป็นทางเดินแลนด์มาร์กกลางศูนย์การเรียนรู้ ประดับไฟสายยามค่ำคืน',
    position: [-5, 0, 6.8],
    targetOffset: [0, 2.2, 0],
    cameraOffset: [7, 6.8, 12],
    labelHeight: 6.3,
    primary: true,
  },
  {
    id: 'chrysanthemum',
    name: 'ดอกเก็กฮวย',
    zone: 'center',
    description:
      'กระถางดินเผาและแปลงดอกเก็กฮวยสีเหลืองทองเรียงรายขนาบสองข้างซุ้มพวงชมพู ใช้ชงชาสมุนไพรเพื่อสุขภาพ',
    position: [-0.8, 0, 5.2],
    targetOffset: [0, 0.9, 0],
    cameraOffset: [6.5, 4.5, 7],
    labelHeight: 2.9,
    primary: true,
  },
  {
    id: 'bamboo-structure',
    name: 'โครงไม้ไผ่',
    zone: 'center',
    description:
      'โครงซุ้มไม้ไผ่โค้งทรงสูงสำหรับไม้เลื้อย เชื่อมต่อด้านหลังซุ้มพวงชมพูสู่แปลงปลูกโซนด้านเหนือ',
    position: [-5, 0, -4.5],
    targetOffset: [0, 2.6, 0],
    cameraOffset: [9, 8.5, 11],
    labelHeight: 6.8,
    primary: false,
  },
  {
    id: 'chicken-coop',
    name: 'เล้าไก่',
    zone: 'center',
    description:
      'เล้าไก่พื้นบ้านยกพื้นหลังคามุงหญ้าคา สไตล์เศรษฐกิจพอเพียง พร้อมฝูงไก่ที่เดินคุ้ยเขี่ยอย่างอารมณ์ดี',
    position: [-25.5, 0, 1.8],
    targetOffset: [0, 1.8, 0],
    cameraOffset: [10, 6.5, 10],
    labelHeight: 5.0,
    primary: true,
  },

  // Left Zone
  {
    id: 'reception-pavilion',
    name: 'ซุ้มรับรอง',
    zone: 'left',
    description:
      'ศาลาไม้รับรองหลังคาจั่วสองหลังสำหรับผู้เยี่ยมชม นั่งพักผ่อน ฟังบรรยาย และหลบแดด พร้อมโคมไฟอุ่นยามค่ำ',
    position: [-15.8, 0, 9.2],
    targetOffset: [0, 1.8, 0],
    cameraOffset: [11, 7.2, 12],
    labelHeight: 4.8,
    primary: true,
  },
  {
    id: 'dragon-tea',
    name: 'ชาเสือมังกร',
    zone: 'left',
    description:
      'กระบะไม้ปลูกต้นชาเสือมังกร 3 แปลงเรียงตัวเป็นระเบียบ สมุนไพรบำรุงกำลังและลดความดัน',
    position: [-15.8, 0, -2.5],
    targetOffset: [0, 0.8, 0],
    cameraOffset: [9.5, 6.5, 9],
    labelHeight: 2.8,
    primary: true,
  },
  {
    id: 'em-bank',
    name: 'ธนาคารจุลินทรีย์',
    zone: 'left',
    description:
      'ถังหมักหัวเชื้อจุลินทรีย์ที่มีประสิทธิภาพ (EM) และน้ำหมักชีวภาพสำหรับรดแปลงผักและบำบัดน้ำเสีย',
    position: [-11.5, 0, 0.6],
    targetOffset: [0, 1.2, 0],
    cameraOffset: [6.5, 4.8, 7],
    labelHeight: 3.7,
    primary: true,
  },
  {
    id: 'fish-pond-left',
    name: 'บ่อปลา (โซนซ้าย)',
    zone: 'left',
    description:
      'บ่อปลาพลาสติกปูผ้าใบสีฟ้าทรงสี่เหลี่ยมพร้อมหลักไม้รอบบ่อ เลี้ยงปลาเศรษฐกิจเพื่อหมุนเวียนน้ำรดแปลงผัก',
    position: [-15.8, 0, -10.8],
    targetOffset: [0, 0.4, 0],
    cameraOffset: [9.5, 7.5, 10],
    labelHeight: 2.6,
    primary: true,
  },
  {
    id: 'em-plots',
    name: 'แปลงการใช้ EM',
    zone: 'left',
    description:
      'แปลงเกษตรทดลองหมายเลข 18 จำนวน 2 แปลง ใช้ปุ๋ยหมักและน้ำหมัก EM ในการบำรุงดินและเพิ่มผลผลิตพืชผัก',
    position: [-16, 0, -16.8],
    targetOffset: [0, 0.6, 0],
    cameraOffset: [9, 8.5, 11],
    labelHeight: 3.2,
    primary: true,
  },
  {
    id: 'mango-tree',
    name: 'ต้นมะม่วง',
    zone: 'left',
    description:
      'แนวต้นมะม่วงให้ร่มเงาตลอดแนวรั้วด้านตะวันตก ออกผลดกตามฤดูกาลช่วยรักษาความชุ่มชื้นในพื้นที่',
    position: [-30.2, 0, 6.2],
    targetOffset: [0, 2.8, 0],
    cameraOffset: [12, 8.5, 12],
    labelHeight: 7.1,
    primary: false,
  },
  {
    id: 'pigpen',
    name: 'คอกหมู',
    zone: 'left',
    description:
      'คอกหมูรั้วไม้พื้นบ้านพร้อมแอ่งโคลนระบายความร้อน เป็นแหล่งปุ๋ยคอกคุณภาพดีสำหรับกองปุ๋ยหมัก',
    position: [-25.5, 0, 8.8],
    targetOffset: [0, 1.1, 0],
    cameraOffset: [9.5, 6.0, 9.5],
    labelHeight: 3.4,
    primary: true,
  },
  {
    id: 'compost-pile',
    name: 'กองปุ๋ยหมัก',
    zone: 'left',
    description:
      'จุดหมักปุ๋ยอินทรีย์จากเศษใบไม้ มูลไก่ และมูลสุกร แปรเปลี่ยนขยะเกษตรเป็นดินปลูกคุณภาพสูง',
    position: [-21.5, 0, 4.5],
    targetOffset: [0, 0.8, 0],
    cameraOffset: [8, 5.2, 8],
    labelHeight: 3.0,
    primary: false,
  },
  {
    id: 'nursery',
    name: 'โรงเพาะชำ',
    zone: 'left',
    description:
      'โรงเรือนหลังคาโค้งโปร่งแสงสำหรับเพาะเมล็ดพันธุ์ผักและกล้าไม้ พร้อมระบบแสงอบอุ่นยามค่ำคืน',
    position: [-25.8, 0, 14.5],
    targetOffset: [0, 1.7, 0],
    cameraOffset: [10, 6.5, 11],
    labelHeight: 4.5,
    primary: true,
  },

  // Right Zone (and facilities placed faithfully to the map image)
  {
    id: 'welcome-sign',
    name: 'ป้ายยินดีต้อนรับ',
    zone: 'right',
    description:
      'ป้ายไม้ยินดีต้อนรับสู่โซนเกษตรทฤษฎีใหม่และแปลงผักอินทรีย์ทางฝั่งตะวันออกของศูนย์การเรียนรู้',
    position: [2.2, 0, 14.6],
    targetOffset: [0, 1.2, 0],
    cameraOffset: [6, 5.0, 9],
    labelHeight: 3.6,
    primary: false,
  },
  {
    id: 'planting-beds',
    name: 'แปลงปลูก',
    zone: 'right',
    description:
      'แปลงปลูกพืชแบบผสมผสาน 3 แปลงใหญ่บริเวณทิศตะวันออกเฉียงเหนือ ปลูกผักสวนครัวและสมุนไพรหลากหลายชนิด',
    position: [11, 0, -13.2],
    targetOffset: [0, 0.8, 0],
    cameraOffset: [11, 9.5, 13],
    labelHeight: 3.4,
    primary: true,
  },
  {
    id: 'canal',
    name: 'คลองไส้ไก่',
    zone: 'right',
    description:
      'คลองไส้ไก่คดเคี้ยวเก็บกักน้ำฝนและกระจายความชุ่มชื้นให้ต้นไม้ทั่วโซนตะวันออกตามหลักศาสตร์พระราชา',
    position: [12.5, 0, 12.6],
    targetOffset: [0, 0.4, 0],
    cameraOffset: [10, 8.5, 14],
    labelHeight: 2.5,
    primary: true,
  },
  {
    id: 'banana-trees',
    name: 'ต้นกล้วย',
    zone: 'right',
    description:
      'ดงต้นกล้วยพี่เลี้ยงริมคลองไส้ไก่ ช่วยสร้างร่มเงา เก็บความชื้นในดิน และใช้ประโยชน์ได้ทุกส่วนของต้น',
    position: [22.2, 0, 4.0],
    targetOffset: [0, 2.2, 0],
    cameraOffset: [10, 7.0, 11],
    labelHeight: 5.8,
    primary: false,
  },
  {
    id: 'vegetable-beds',
    name: 'แปลงผัก',
    zone: 'right',
    description:
      'แปลงผักอินทรีย์ 4 แปลง ปลูกกะหล่ำปลี ต้นหอม แครอท มะเขือเทศ และผักสลัดหมุนเวียนตลอดทั้งปี',
    position: [8.0, 0, 3.2],
    targetOffset: [0, 0.6, 0],
    cameraOffset: [11, 9.0, 13],
    labelHeight: 2.9,
    primary: true,
  },
  {
    id: 'soursop-tree',
    name: 'ต้นทุเรียนเทศ',
    zone: 'right',
    description:
      'ต้นทุเรียนเทศทรงพุ่มใหญ่ใจกลางโซนขวา ไม้ผลสมุนไพรที่มีคุณค่าทางโภชนาการสูงและให้ร่มเงาร่มรื่น',
    position: [7.5, 0, -6.4],
    targetOffset: [0, 3.0, 0],
    cameraOffset: [12, 8.5, 13],
    labelHeight: 7.4,
    primary: true,
  },
  {
    id: 'tamarind-fence',
    name: 'รั้วต้นมะขาม',
    zone: 'right',
    description:
      'แนวรั้วต้นมะขามสีเขียวขจีตลอดริมถนนและรั้วไม้ฝั่งตะวันออก ช่วยบังลมและเพิ่มความร่มรื่น',
    position: [25.6, 0, -4.5],
    targetOffset: [0, 2.6, 0],
    cameraOffset: [-12, 8.5, 12],
    labelHeight: 6.4,
    primary: false,
  },
  {
    id: 'trees-grove',
    name: 'ต้นไม้',
    zone: 'right',
    description:
      'กลุ่มไม้สนและไม้ยืนต้นโซนตะวันออกเฉียงใต้ สร้างบรรยากาศป่าขนาดย่อมและกรองอากาศบริสุทธิ์',
    position: [18.0, 0, -2.5],
    targetOffset: [0, 2.8, 0],
    cameraOffset: [11, 8.0, 12],
    labelHeight: 6.8,
    primary: false,
  },
  {
    id: 'fish-pond-right',
    name: 'บ่อปลา (โซนขวา)',
    zone: 'right',
    description:
      'บ่อปลาธรรมชาติริมขอบตะวันออกเฉียงเหนือ เต็มไปด้วยใบบัวและฝูงปลาว่ายวนอย่างสงบ',
    position: [22.0, 0, -13.5],
    targetOffset: [0, 0.4, 0],
    cameraOffset: [10, 7.5, 11],
    labelHeight: 2.6,
    primary: true,
  },
  {
    id: 'frog-pond',
    name: 'บ่อกบ',
    zone: 'right',
    description:
      'บ่อเลี้ยงกบแบบธรรมชาติที่มีใบบัว ดอกบัวสีชมพู และต้นกก ช่วยรักษาสมดุลระบบนิเวศในแปลงเกษตร',
    position: [-15.8, 0, -7.2],
    targetOffset: [0, 0.4, 0],
    cameraOffset: [7.5, 5.2, 7.5],
    labelHeight: 2.6,
    primary: true,
  },
  {
    id: 'toilet',
    name: 'ห้องน้ำ',
    zone: 'right',
    description:
      'ห้องน้ำสะอาดสีฟ้าบริเวณมุมซ้ายบนตามผังวิทยาลัย พร้อมโคมไฟส่องสว่างอัตโนมัติในเวลากลางคืน',
    position: [-29.4, 0, -15.4],
    targetOffset: [0, 1.5, 0],
    cameraOffset: [9, 6.2, 10],
    labelHeight: 4.5,
    primary: true,
  },
  {
    id: 'house',
    name: 'บ้านพัก',
    zone: 'right',
    description:
      'บ้านพักผู้ดูแลศูนย์การเรียนรู้หลังคาสีแดงอบอุ่น ตัวอย่างบ้านพอเพียงพร้อมไฟหน้าต่างสว่างยามค่ำ',
    position: [-25.0, 0, -10.8],
    targetOffset: [0, 1.9, 0],
    cameraOffset: [10, 6.5, 10],
    labelHeight: 5.2,
    primary: true,
  },
  {
    id: 'mushroom-farm',
    name: 'ฟาร์มเห็ด',
    zone: 'right',
    description:
      'โรงเรือนเพาะเห็ดหลังคาโค้งสีฟ้าติดตั้งแผงโซลาร์เซลล์ ผนังสีส้มโดดเด่น เปิดไฟอบอุ่นภายในยามค่ำคืน',
    position: [-25.6, 0, -4.4],
    targetOffset: [0, 1.9, 0],
    cameraOffset: [11, 7.2, 11],
    labelHeight: 5.2,
    primary: true,
  },
];
