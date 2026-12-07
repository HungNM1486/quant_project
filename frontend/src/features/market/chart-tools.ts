// Tên tiếng Việt cho công cụ có sẵn của klinecharts. Mã nào thiếu tên thì hiển thị nguyên mã.

/** Chỉ báo vẽ đè lên giá. Các chỉ báo còn lại nằm ở khung riêng bên dưới. */
export const PRICE_INDICATORS = ["MA", "EMA", "SMA", "BBI", "BOLL", "SAR", "AVP"];

export const INDICATOR_NAMES: Record<string, string> = {
  MA: "Trung bình động",
  EMA: "Trung bình động hàm mũ",
  SMA: "Trung bình động làm mượt",
  BBI: "Chỉ số bò gấu",
  BOLL: "Dải Bollinger",
  SAR: "Parabolic SAR",
  AVP: "Giá trung bình theo giá trị",
  VOL: "Khối lượng",
  MACD: "Hội tụ, phân kỳ trung bình động",
  KDJ: "Stochastic KDJ",
  RSI: "Sức mạnh tương đối",
  BIAS: "Độ lệch so với trung bình",
  BRAR: "Sức mua bán BR, AR",
  CCI: "Kênh hàng hoá CCI",
  DMI: "Chuyển động định hướng",
  CR: "Chỉ số năng lượng",
  PSY: "Tâm lý thị trường",
  DMA: "Chênh lệch trung bình động",
  TRIX: "Trung bình mũ ba lần",
  OBV: "Khối lượng cân bằng",
  VR: "Tỷ lệ khối lượng",
  WR: "Williams %R",
  MTM: "Động lượng",
  EMV: "Độ dễ dịch chuyển giá",
  ROC: "Tốc độ thay đổi giá",
  PVT: "Xu hướng giá và khối lượng",
  AO: "Awesome Oscillator",
};

export const OVERLAY_NAMES: Record<string, string> = {
  segment: "Đoạn thẳng",
  rayLine: "Tia",
  straightLine: "Đường thẳng",
  horizontalSegment: "Đoạn ngang",
  horizontalRayLine: "Tia ngang",
  horizontalStraightLine: "Đường ngang",
  verticalSegment: "Đoạn dọc",
  verticalRayLine: "Tia dọc",
  verticalStraightLine: "Đường dọc",
  priceLine: "Đường giá",
  parallelStraightLine: "Kênh song song",
  priceChannelLine: "Kênh giá",
  fibonacciLine: "Fibonacci",
  simpleAnnotation: "Chú thích",
  simpleTag: "Nhãn giá",
  brush: "Bút vẽ tự do",
};

/** Công cụ cần người dùng nhập chữ */
export const TEXT_OVERLAYS = ["simpleAnnotation", "simpleTag"];

export const CANDLE_TYPES = {
  candle_solid: "Nến đặc",
  candle_stroke: "Nến rỗng",
  candle_up_stroke: "Rỗng khi tăng",
  candle_down_stroke: "Rỗng khi giảm",
  ohlc: "Thanh OHLC",
  area: "Đường giá đóng cửa",
} as const;

export const AXIS_TYPES = { normal: "Giá", percentage: "Phần trăm", logarithm: "Logarit" } as const;

export const MAGNET_MODES = { normal: "Tắt", weak_magnet: "Nhẹ", strong_magnet: "Mạnh" } as const;

/** Nhóm công cụ trên cột bên trái. Công cụ đầu nhóm là công cụ mặc định của nút. */
export const OVERLAY_GROUPS = [
  {
    label: "Đường",
    tools: [
      "segment",
      "rayLine",
      "straightLine",
      "horizontalStraightLine",
      "horizontalRayLine",
      "horizontalSegment",
      "verticalStraightLine",
      "verticalRayLine",
      "verticalSegment",
      "priceLine",
    ],
  },
  { label: "Kênh", tools: ["parallelStraightLine", "priceChannelLine"] },
  { label: "Fibonacci", tools: ["fibonacciLine"] },
  { label: "Ghi chú", tools: ["simpleAnnotation", "simpleTag"] },
  { label: "Bút vẽ", tools: ["brush"] },
];
