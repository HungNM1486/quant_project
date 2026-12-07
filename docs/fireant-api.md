# API Fireant

Ghi lại các đường dẫn đã thử và trả dữ liệu ngày **07/12/2026**, chủ yếu với mã HPG.

Đây không phải tài liệu chính thức của Fireant: đường dẫn được dò bằng cách gọi thử, nên có thể thiếu và có thể thay đổi bất cứ lúc nào. Gọi lại để kiểm tra trước khi dùng.

## Cách gọi

- Địa chỉ gốc: `https://restv2.fireant.vn`
- Phương thức: `GET`, kết quả là JSON
- Header: `Authorization: Bearer <FIREANT_TOKEN>`. Token nằm trong `backend/.env`, không ghi vào code hay git.
- Code có sẵn: `create_session(token)` trong [`backend/app/clients/fireant.py`](../backend/app/clients/fireant.py)

```python
# chạy trong thư mục backend: uv run python
from app.clients.fireant import create_session
from app.config import get_settings

session = create_session(get_settings().fireant_token.get_secret_value())
response = session.get("https://restv2.fireant.vn/symbols/HPG/fundamental", timeout=30)
response.raise_for_status()
print(response.json())
```

## Đang dùng trong app

### `/symbols/{mã}/historical-quotes`

Dữ liệu từng phiên. Tham số: `startDate`, `endDate` (dạng `YYYY-MM-DD`), `offset`, `limit`.

Mọi trường đều được lưu vào bảng `symbols`. Cột lấy thẳng từ nguồn giữ nguyên giá trị, chưa điều chỉnh.

| Cột | Trường Fireant | Ý nghĩa |
|---|---|---|
| `open` | `priceOpen` | Giá mở cửa, chưa điều chỉnh |
| `high` | `priceHigh` | Giá cao nhất, chưa điều chỉnh |
| `low` | `priceLow` | Giá thấp nhất, chưa điều chỉnh |
| `close` | `priceClose` | Giá đóng cửa, chưa điều chỉnh |
| `reference_price` | `priceBasic` | Giá tham chiếu, chưa điều chỉnh |
| `average_price` | `priceAverage` | Giá trung bình trong phiên, chưa điều chỉnh |
| `adjustment_ratio` | `adjRatio` | Hệ số điều chỉnh: giá điều chỉnh = giá / hệ số |
| `price_unit` | `unit` | Đơn vị của giá, tính bằng đồng (1000 = nghìn đồng) |
| `matched_volume` | `dealVolume` | Khối lượng khớp lệnh (cổ phiếu) |
| `matched_value` | `totalValue` − `putthroughValue` | Giá trị khớp lệnh (đồng) |
| `negotiated_volume` | `putthroughVolume` | Khối lượng thỏa thuận (cổ phiếu) |
| `negotiated_value` | `putthroughValue` | Giá trị thỏa thuận (đồng) |
| `total_volume` | `totalVolume` | Tổng khối lượng do Fireant trả về, gồm thỏa thuận |
| `total_value` | `totalValue` | Tổng giá trị do Fireant trả về (đồng) |
| `foreign_buy_volume` | `buyForeignQuantity` | Khối ngoại mua (cổ phiếu) |
| `foreign_buy_value` | `buyForeignValue` | Khối ngoại mua (đồng) |
| `foreign_sell_volume` | `sellForeignQuantity` | Khối ngoại bán (cổ phiếu) |
| `foreign_sell_value` | `sellForeignValue` | Khối ngoại bán (đồng) |
| `foreign_room` | `currentForeignRoom` | Room còn lại cho khối ngoại (cổ phiếu) |
| `buy_order_count` | `buyCount` | Số lệnh đặt mua |
| `buy_order_volume` | `buyQuantity` | Khối lượng đặt mua (cổ phiếu) |
| `sell_order_count` | `sellCount` | Số lệnh đặt bán |
| `sell_order_volume` | `sellQuantity` | Khối lượng đặt bán (cổ phiếu) |
| `proprietary_matched_net_value` | `propTradingNetDealValue` | Tự doanh mua ròng qua khớp lệnh (đồng) |
| `proprietary_negotiated_net_value` | `propTradingNetPTValue` | Tự doanh mua ròng qua thỏa thuận (đồng) |
| `proprietary_total_net_value` | `propTradingNetValue` | Tự doanh mua ròng tổng cộng (đồng) |

Giá cổ phiếu tính bằng **nghìn đồng**, chỉ số tính bằng điểm, giá trị tính bằng đồng.

**Cảnh báo:** có phiên `totalVolume` không bằng khớp lệnh cộng thỏa thuận (nhiều nhất ngày 16/07/2025), hoặc `putthroughValue` lớn hơn `totalValue` (hay gặp ở VN30, HNXINDEX). Khi đó app giữ nguyên `totalValue`, không trừ. Giá trị giao dịch của chỉ số không đáng tin.

**Cảnh báo:** trước 2021, ở nhiều ngày chốt quyền `priceBasic` vẫn bằng giá đóng cửa hôm trước (chưa điều chỉnh). Không dùng giá tham chiếu cũ để backtest.

## Chưa dùng

### Thông tin mã

| Đường dẫn | Trường chính |
|---|---|
| `/symbols/{mã}` | `name`, `exchange` (`HSX`, `HNX`, `UPCOM`; chỉ số để trống), `type` (`stock`, `index`), `isListing`, `industryCode`, `icbCode` |
| `/symbols/{mã}/profile` | `companyName`, `shortName`, `internationalName`, `overview`, `history`, `businessAreas` (HTML), `employees`, `branches`, `charterCapital`, `dateOfListing`, `initialListingPrice`, `listingVolume`, `stateOwnership`, `foreignOwnership`, `otherOwnership`, liên hệ |
| `/symbols/{mã}/fundamental` | `marketCap`, `pe`, `eps`, `beta`, `dividend`, `dividendYield`, `sharesOutstanding`, `freeShares`, `high52Week`, `low52Week`, `priceChange1y`, `avgVolume10d`, `avgVolume3m`, `sales_TTM`, `netProfit_TTM`, tỷ lệ sở hữu |
| `/symbols/{mã}/financial-indicators` | Danh sách chỉ số: `name`, `groupName`, `value`, `change`, `industryValue`, `description` |
| `/symbols/search?keywords=HP&offset=0&limit=3` | Tìm mã, trường giống `/symbols/{mã}` |
| `/instruments` | Khoảng 3.800 mã (gồm cả chứng quyền): `symbol`, `name`, `exchange`, `type`, `unit` |

Ở `profile` và `fundamental`, giá tính bằng **đồng** (khác `historical-quotes`). Tỷ lệ là số từ 0 đến 1.

`TTM` (trailing twelve months) là tổng 12 tháng gần nhất.

### Cổ đông và công ty

| Đường dẫn | Trường chính |
|---|---|
| `/symbols/{mã}/holders` | `name`, `position`, `shares`, `ownership`, `isOrganization`, `isForeigner`, `isFounder`, `reported` |
| `/symbols/{mã}/officers` | `name`, `position`, `isForeigner` |
| `/symbols/{mã}/subsidiaries` | `companyName`, `ownership`, `shares`, `charterCapital`, `isListed` |
| `/symbols/{mã}/holder-transactions?limit=2` | `name`, `position`, `type`, `registeredVolume`, `executionVolume`, `startDate`, `endDate`, `executionDate` |

### Tài chính, sự kiện, tin tức

| Đường dẫn | Trường chính |
|---|---|
| `/symbols/{mã}/financial-data?type=Y&count=2` | `year`, `quarter`, `icbName`, `financialValues` (object chứa số liệu) |
| `/symbols/{mã}/full-financial-reports?type=1&year=2025&quarter=4&limit=2` | Từng dòng báo cáo: `name`, `parentID`, `level`, `values` (theo kỳ) |
| `/symbols/{mã}/dividends` | `year`, `cashDividend`, `stockDividend`, `totalAssets`, `stockHolderEquity` |
| `/symbols/{mã}/timescale-marks?startDate=2025-01-01&endDate=2026-12-07` | Mốc để đánh dấu trên biểu đồ: `date`, `label`, `title` (ví dụ ngày công bố báo cáo quý) |
| `/events/search?symbol={mã}&orderBy=1&startDate=2025-01-01&endDate=2026-12-31&offset=0&limit=2` | `symbol`, `title`, `type`, `recordDate`, `registrationDate`, `executionDate` (xem mục dưới) |
| `/posts?symbol={mã}&type=1&offset=0&limit=2` | Tin tức: `title`, `description`, `date`, `postSource`, `files`, `taggedSymbols` |

Giá trị tham số như `type=1` (ở các đường dẫn khác `events`) và `orderBy=1` lấy theo lần gọi thử, chưa rõ các giá trị khác có nghĩa gì.

### Danh sách mã có điều chỉnh giá

Gọi `/events/search` mà **không truyền `symbol`** thì được sự kiện của toàn thị trường:

```
/events/search?orderBy=1&startDate=2026-11-01&endDate=2026-12-31&offset=0&limit=100
```

Lần gọi ngày 07/12/2026 trả 131 sự kiện của 122 mã. Còn trang sau thì tăng `offset`. Thêm `type=1` để chỉ lấy một loại.

| `type` | Loại sự kiện | Ví dụ `title` |
|---|---|---|
| 1 | Cổ tức tiền mặt | Cổ tức năm 2026 bằng tiền, tỷ lệ 2.000đ/CP |
| 2 | Cổ tức cổ phiếu | Cổ tức năm 2026 bằng cổ phiếu, tỷ lệ 100:15 |
| 3 | Phát hành thêm cho cổ đông hiện hữu | Phát hành CP cho CĐHH, tỷ lệ 1:1, giá 10000đ/CP |

- `recordDate` là **ngày giao dịch không hưởng quyền**, tức ngày giá được điều chỉnh. Đã đối chiếu: 74/74 lần `adjustment_ratio` của 30 cổ phiếu VN30 thay đổi (từ 01/2025 đến 07/12/2026) đều trùng `recordDate`.
- `registrationDate` và `executionDate` không trùng ngày nào trong số đó. Theo tên và dữ liệu thì có vẻ là ngày đăng ký cuối cùng và ngày thực hiện, nhưng chưa xác nhận.
- Chưa kiểm tra `startDate`, `endDate` lọc theo loại ngày nào, và còn `type` nào khác ngoài ba loại trên không.
- Dùng để biết mã nào cần đồng bộ lại: sau `recordDate`, hệ số điều chỉnh của các ngày cũ thay đổi.

## Không có

- **Giá trần, giá sàn:** không thấy ở đường dẫn nào đã thử.
- Trả lỗi 404: `/symbols/{mã}/intraday-quotes`, `/symbols/{mã}/quote`, `/symbols/{mã}/market-depth`.

## Lưu ý khi dùng cho quant

- **Look-ahead bias** (dùng thông tin mà lúc đó chưa có): `fundamental`, `holders`, `financial-indicators` là số hiện tại, không áp ngược về quá khứ.
- Báo cáo tài chính phải tính theo **ngày công bố**, không theo ngày kết thúc quý. Ví dụ báo cáo quý 4/2024 của HPG được đánh dấu ngày 30/01/2025.
- Số liệu tài chính cũ có thể đã được công ty điều chỉnh lại sau khi công bố lần đầu.
