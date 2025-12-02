# GTFS数据集成说明

## 概述

本项目已集成TCAT（Tompkins Consolidated Area Transit）的官方GTFS数据，提供真实的公交线路和站点信息。

## 数据来源

GTFS数据来自美国联邦交通管理局（FTA）整理的GTFS Weblinks表：
- **数据URL**: https://s3.amazonaws.com/tcat-gtfs/tcat-ny-us.zip
- **数据提供方**: Tompkins Consolidated Area Transit (TCAT)
- **数据格式**: 标准GTFS格式

## 数据处理流程

1. **下载GTFS数据**: 从TCAT官方源下载压缩包
2. **解析GTFS文件**:
   - `routes.txt`: 所有线路信息
   - `trips.txt`: 线路下的具体班次
   - `stop_times.txt`: 每个班次经过的站点顺序和时间
   - `stops.txt`: 所有站点的详细信息（名称、经纬度）
3. **数据处理逻辑**:
   - 从`routes.txt`获取所有`route_id`
   - 在`trips.txt`中筛选每条线路的`trip_id`
   - 将`trip_id`与`stop_times.txt`连接（按`trip_id` + `stop_sequence`排序）
   - 用`stops.txt`将`stop_id`替换为具体站名和经纬度
4. **生成JSON文件**: 处理后的数据保存为`routes-data.json`供前端使用

## 使用方法

### 更新GTFS数据

运行Python脚本处理GTFS数据：

```bash
python3 process_gtfs.py
```

脚本会：
- 自动下载最新的GTFS数据（如果本地不存在）
- 解析并处理数据
- 生成`routes-data.json`文件

### 前端使用

前端代码（`app.js`）会自动加载`routes-data.json`文件：

```javascript
// 自动加载GTFS数据
loadGTFSRoutes();

// 数据格式
{
  "success": true,
  "routes": [
    {
      "id": "10",
      "shortName": "10",
      "longName": "10",
      "type": 3,
      "color": "#211561",
      "stops": [
        {
          "id": "100",
          "name": "Ithaca Commons - Seneca St",
          "lat": 42.440536,
          "lng": -76.496507,
          "code": "100"
        }
        // ... 更多站点
      ]
    }
    // ... 更多线路
  ]
}
```

## 功能特性

### 1. 地图显示
- 所有线路在地图上显示为彩色路线
- 路线颜色来自GTFS数据中的`route_color`
- 点击路线可查看线路信息和站点数量

### 2. 实时公交信息面板
- 显示所有线路及其站点信息
- 显示线路方向（首站 ↔ 末站）
- 显示站点数量
- 保持原有UI样式

### 3. 数据统计
当前处理的数据包括：
- **25条线路**
- **633个站点**
- **5084个班次**
- **93420条停靠时间记录**

## 示例：线路90（Collegetown – North Campus 夜间环线）

根据GTFS数据处理逻辑，线路90的数据结构：

1. `routes.txt`中`route_id = 90`的记录
2. `trips.txt`中所有属于该`route_id`的`trip_id`
3. `stop_times.txt`中，这些`trip_id`下的：
   - `stop_sequence`（决定先后顺序）
   - `arrival_time` / `departure_time`
   - `stop_id`
4. `stops.txt`中，每个`stop_id`对应的：
   - `stop_name`（如 "Ithaca Commons / Green St"）
   - `stop_lat` / `stop_lon`（经纬度）

## 文件说明

- `process_gtfs.py`: Python脚本，用于下载和处理GTFS数据
- `routes-data.json`: 处理后的JSON数据文件（供前端使用）
- `gtfs-data/`: GTFS原始数据目录（已添加到.gitignore）
- `gtfs-data.zip`: GTFS压缩包（已添加到.gitignore）

## 注意事项

1. **数据更新**: GTFS数据可能需要定期更新，建议每月运行一次`process_gtfs.py`
2. **文件大小**: `routes-data.json`约200KB，适合前端直接加载
3. **浏览器兼容性**: 使用现代浏览器的`fetch` API加载JSON数据
4. **GitHub Pages**: `routes-data.json`已包含在仓库中，可直接通过GitHub Pages访问

## 未来改进

- [ ] 添加实时车辆位置数据
- [ ] 实现站点搜索功能
- [ ] 添加线路时刻表显示
- [ ] 集成天气影响预测
- [ ] 添加用户反馈数据收集

