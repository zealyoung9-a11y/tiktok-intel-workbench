/* ============================================================
 * data.js — 数据结构定义 + 演示数据（Phase 1 UI 测试专用）
 *
 * ⚠️ 重要声明：
 * 本文件所有数据均为 DEMO 演示数据，仅用于 Phase 1 界面与交互测试。
 * 每一条记录均带 data_grade: "DEMO"，页面上有醒目的"演示数据"横幅。
 * 这些数据不是真实采集结果，不得作为任何决策依据。
 * Phase 2 接入真实源后，由 adapter 层替换，UI 无需改动。
 * ============================================================ */

(function (global) {
  'use strict';

  const DEMO = 'DEMO'; // 数据分级：DEMO | REAL | AI | EST | N/A

  /* ---------- 数据结构 Schema（接口预留） ---------- */
  const SCHEMA = {
    video: {
      id: 'string  平台视频ID，去重主键',
      brand: 'string  竞品品牌',
      video_url: 'string  TikTok 原链接',
      cover_url: 'string  封面地址（DEMO 阶段为 CSS 渐变占位）',
      creator: 'string  达人账号',
      creator_url: 'string',
      followers: 'number  粉丝数',
      posted_at: 'ISO8601  发布时间',
      views: 'number  播放量',
      likes: 'number  点赞',
      comments: 'number  评论',
      shares: 'number  分享',
      bgm: 'string  BGM 名称',
      hashtags: 'string[]',
      content_type: 'string  内容类型',
      brand_product: 'string  品牌/产品信息',
      growth_trend: 'string  增长趋势',
      ai_breakdown: 'object  AI 爆款拆解（8 段）',
      metrics_source: 'creative_center | public_page_manual | third_party | DEMO',
      data_grade: 'DEMO | REAL | AI | EST | N/A',
      collected_at: 'ISO8601',
      updated_at: 'ISO8601',
      collection_status: 'ok | stale | failed | manual | demo',
      dedupe_key: 'string'
    },
    keyword: {
      id: 'string', term: 'string', region: 'string', period: '24h|7d|30d',
      heat: 'number', change_pct: 'number', trend_series: 'number[]',
      data_grade: 'DEMO | REAL | AI | EST | N/A', source: 'string',
      collected_at: 'ISO8601'
    },
    hashtag: {
      id: 'string', tag: 'string', video_count: 'number', views: 'number',
      change_pct: 'number', trend_series: 'number[]', top_video_id: 'string',
     切入方向: 'string', data_grade: 'string', source: 'string', collected_at: 'ISO8601'
    },
    bgm: {
      id: 'string', name: 'string', author: 'string', music_url: 'string',
      video_count: 'number', change_pct: 'number', trend_series: 'number[]',
      scene: 'string  适用场景', recommend_level: 'S|A|B|C',
      rising: 'boolean  是否飙升', commercial: 'boolean  可商用',
      data_grade: 'string', source: 'string', collected_at: 'ISO8601'
    }
  };

  const META = {
    region: 'US',
    collected_at: '2026-12-08T10:20:00+08:00',
    demo: true
  };

  /* ---------- 竞品品牌 ---------- */
  const brands = [
    { id: 'halara', name: 'HALARA', color: '#4f46e5' },
    { id: 'yeoreo', name: 'YEOREO', color: '#0ea5e9' },
    { id: 'yeoreo-shop', name: 'YEOREO Shop', color: '#14b8a6' },
    { id: 'gymshark', name: 'Gymshark', color: '#f59e0b' },
    { id: 'setactive', name: 'SET Active', color: '#ec4899' }
  ];

  const contentTypes = ['试穿测评', '健身展示', '穿搭转场', '产品开箱', 'Lifestyle Vlog', '达人日常'];

  /* ---------- 竞品视频（DEMO） ---------- */
  function mkVideo(o) {
    return Object.assign({
      data_grade: DEMO,
      metrics_source: 'DEMO',
      collection_status: 'demo',
      collected_at: META.collected_at,
      updated_at: META.collected_at,
      ai_breakdown: null
    }, o);
  }

  const videos = [
    mkVideo({
      id: 'demo-v001', brand: 'HALARA', brand_product: 'HALARA Flex™ 高腰瑜伽裤',
      cover_gradient: 'linear-gradient(135deg,#6366f1,#a855f7)', cover_label: '试穿转场',
      video_url: 'https://www.tiktok.com/@halara/video/demo001',
      creator: '@mia.fitness', creator_url: 'https://www.tiktok.com/@mia.fitness', followers: 128000,
      posted_at: '2026-12-07T09:15:00Z', views: 1840000, likes: 213000, comments: 4820, shares: 16700,
      bgm: 'original sound — mia.fitness', hashtags: ['#halara', '#leggingsreview', '#fitcheck', '#squatproof'],
      content_type: '试穿测评', growth_trend: 'fast_up',
      ai_breakdown: {
        hook: '前 3 秒用"我找到了不会透的黑色瑜伽裤"直击痛点，配合深蹲测试画面',
        structure: 'Hook(3s) → 痛点演示(5s) → 产品上身(8s) → 深蹲测试(6s) → 结论+CTA(4s)',
        selling: '以"深蹲不透"作为可视化卖点，用动作证明而非口播罗列',
        shooting: '固定机位 + 近距离特写，光照充足突出面料质感，转场用遮挡切换',
        delivery: '语速偏快、口语化，情绪真实，像朋友分享而非广告',
        comments: '高频评论集中在"链接""尺码""是否 squat proof"',
        reason: '痛点明确 + 可视化证明 + 自然的达人语气，三项叠加形成高互动',
        borrow: '借鉴"动作证明卖点"结构，用我们产品的核心优势做同类可视化测试'
      }
    }),
    mkVideo({
      id: 'demo-v002', brand: 'YEOREO', brand_product: 'YEOREO 云感运动内衣',
      cover_gradient: 'linear-gradient(135deg,#0ea5e9,#14b8a6)', cover_label: '健身展示',
      video_url: 'https://www.tiktok.com/@yeoreo/video/demo002',
      creator: '@trainwithjules', creator_url: 'https://www.tiktok.com/@trainwithjules', followers: 89000,
      posted_at: '2026-12-07T14:30:00Z', views: 962000, likes: 118000, comments: 2940, shares: 8900,
      bgm: 'Better Now (sped up) — Collective', hashtags: ['#yeoreo', '#gymwear', '#workoutoutfit', '#athleisure'],
      content_type: '健身展示', growth_trend: 'up',
      ai_breakdown: {
        hook: '开场即高强度训练镜头 + 字幕"支撑力测试"，3 秒内交代场景',
        structure: '训练画面(4s) → 字幕提问(3s) → 产品细节(7s) → 训练实拍(8s) → CTA(3s)',
        selling: '把"支撑力"转化为高强度动作中的稳定表现',
        shooting: '多机位切换，跟拍 + 固定，节奏随 BGM 卡点',
        delivery: '少口播多字幕，靠画面与音乐推动',
        comments: '评论询问"尺码建议""适合跑步吗"',
        reason: '场景代入感强，BGM 卡点提升完播，产品出现在真实使用中',
        borrow: '采用"场景化测试"而非棚拍，配合上升 BGM 卡点剪辑'
      }
    }),
    mkVideo({
      id: 'demo-v003', brand: 'HALARA', brand_product: 'HALARA 休闲阔腿裤',
      cover_gradient: 'linear-gradient(135deg,#f59e0b,#ef4444)', cover_label: '穿搭转场',
      video_url: 'https://www.tiktok.com/@halara/video/demo003',
      creator: '@stylebyanna', creator_url: 'https://www.tiktok.com/@stylebyanna', followers: 245000,
      posted_at: '2026-12-06T18:00:00Z', views: 2310000, likes: 287000, comments: 6100, shares: 24300,
      bgm: 'transition beat — @creatorsound', hashtags: ['#halara', '#ootd', '#pilatesoutfit', '#butterysoft'],
      content_type: '穿搭转场', growth_trend: 'peak',
      ai_breakdown: {
        hook: '用 3 套 look 快速闪切制造视觉钩子',
        structure: '闪切预告(2s) → Look1(5s) → Look2(5s) → Look3(5s) → 合集(4s)',
        selling: '突出"一条裤子多种穿法"，用搭配多样性表达性价比',
        shooting: '定点转场，统一机位与光线，衣物甩动遮挡切镜',
        delivery: '几乎无口播，靠文字标签与音乐节奏',
        comments: '大量"色号""链接""求同款上衣"',
        reason: '转场节奏舒适 + 多场景展示，收藏与分享率高',
        borrow: '用"一衣多穿"结构展示我们产品的搭配延展性'
      }
    }),
    mkVideo({
      id: 'demo-v004', brand: 'Gymshark', brand_product: 'Gymshark 训练短裤',
      cover_gradient: 'linear-gradient(135deg,#334155,#0f172a)', cover_label: '产品开箱',
      video_url: 'https://www.tiktok.com/@gymshark/video/demo004',
      creator: '@liftwithkay', creator_url: 'https://www.tiktok.com/@liftwithkay', followers: 61000,
      posted_at: '2026-12-06T08:20:00Z', views: 487000, likes: 52300, comments: 1180, shares: 3200,
      bgm: 'original sound — liftwithkay', hashtags: ['#gymshark', '#gymwear', '#unboxing', '#fitcheck'],
      content_type: '产品开箱', growth_trend: 'up',
      ai_breakdown: {
        hook: '开箱瞬间特写 + "这个价位能做到吗"制造悬念',
        structure: '开箱(4s) → 面料特写(6s) → 上身(7s) → 训练测试(6s) → 结论(3s)',
        selling: '用面料细节与实穿对比建立价值感',
        shooting: '俯拍开箱 + 微距面料特写，自然光',
        delivery: '真诚测评语气，承认优缺点提升可信度',
        comments: '关注"是否值得""和某品牌对比"',
        reason: '开箱类天然吸引力 + 客观测评提升信任',
        borrow: '保留"客观优缺点"表达，避免纯夸赞式口播'
      }
    }),
    mkVideo({
      id: 'demo-v005', brand: 'SET Active', brand_product: 'SET Active 瑜伽套装',
      cover_gradient: 'linear-gradient(135deg,#ec4899,#8b5cf6)', cover_label: 'Lifestyle Vlog',
      video_url: 'https://www.tiktok.com/@setactive/video/demo005',
      creator: '@pilateswithsam', creator_url: 'https://www.tiktok.com/@pilateswithsam', followers: 173000,
      posted_at: '2026-12-05T20:10:00Z', views: 1290000, likes: 164000, comments: 3900, shares: 12100,
      bgm: 'soft morning — @ambientloop', hashtags: ['#setactive', '#pilatesoutfit', '#athleisure', '#ootd'],
      content_type: 'Lifestyle Vlog', growth_trend: 'slow_up',
      ai_breakdown: {
        hook: '晨间氛围镜头 + "普拉提女孩的穿搭"定位人群',
        structure: '晨间场景(5s) → 穿搭展示(7s) → 普拉提片段(8s) → 咖啡收尾(5s)',
        selling: '将产品嵌入理想生活方式，而非单独展示',
        shooting: '暖色调、自然光、手持轻微晃动营造真实感',
        delivery: '轻声叙述，节奏舒缓',
        comments: '评论偏"氛围感""整体搭配链接"',
        reason: '生活方式共鸣强，适合建立品牌调性',
        borrow: '用生活场景承载产品，避免硬广感'
      }
    }),
    mkVideo({
      id: 'demo-v006', brand: 'YEOREO Shop', brand_product: 'YEOREO Shop 高腰紧身裤',
      cover_gradient: 'linear-gradient(135deg,#14b8a6,#3b82f6)', cover_label: '达人日常',
      video_url: 'https://www.tiktok.com/@yeoreo/video/demo006',
      creator: '@everydaywithlee', creator_url: 'https://www.tiktok.com/@everydaywithlee', followers: 42000,
      posted_at: '2026-12-05T11:45:00Z', views: 356000, likes: 41200, comments: 960, shares: 2600,
      bgm: 'original sound — everydaywithlee', hashtags: ['#yeoreo', '#leggingsreview', '#butterysoft'],
      content_type: '达人日常', growth_trend: 'up',
      ai_breakdown: {
        hook: '真实日常抱怨"找不到舒服的裤子"引发共鸣',
        structure: '痛点吐槽(5s) → 试用(7s) → 一天穿着(6s) → 推荐(4s)',
        selling: '以"全天舒适"作为核心体验卖点',
        shooting: '手持 vlog 风格，居家与外出场景切换',
        delivery: '强共鸣的口语表达',
        comments: '评论"链接""真的舒服吗"',
        reason: '真实感强，素人型达人可信度高',
        borrow: '用真实体验叙事替代夸张功效承诺'
      }
    })
  ];

  /* ---------- 关键词（DEMO） ---------- */
  function series(base, pct) {
    const out = [];
    let v = base;
    for (let i = 0; i < 7; i++) { out.push(Math.round(v)); v = v * (1 + pct / 100); }
    return out;
  }
  const keywords = [
    { id: 'kw1', term: 'Activewear', heat: 92, change_pct: 12, region: 'US', trend_series: series(70, 5), data_grade: DEMO, source: 'DEMO' },
    { id: 'kw2', term: 'Workout Outfit', heat: 88, change_pct: 18, region: 'US', trend_series: series(62, 7), data_grade: DEMO, source: 'DEMO' },
    { id: 'kw3', term: 'Gym Wear', heat: 81, change_pct: 6, region: 'US', trend_series: series(70, 2.5), data_grade: DEMO, source: 'DEMO' },
    { id: 'kw4', term: 'Yoga Outfit', heat: 79, change_pct: 21, region: 'US', trend_series: series(55, 8), data_grade: DEMO, source: 'DEMO' },
    { id: 'kw5', term: 'Pilates Outfit', heat: 76, change_pct: 34, region: 'US', trend_series: series(48, 12), data_grade: DEMO, source: 'DEMO' },
    { id: 'kw6', term: 'Athleisure', heat: 74, change_pct: 9, region: 'US', trend_series: series(60, 3.5), data_grade: DEMO, source: 'DEMO' },
    { id: 'kw7', term: 'Leggings Review', heat: 71, change_pct: 15, region: 'US', trend_series: series(55, 6), data_grade: DEMO, source: 'DEMO' },
    { id: 'kw8', term: 'Squat Proof', heat: 68, change_pct: 27, region: 'US', trend_series: series(45, 10), data_grade: DEMO, source: 'DEMO' },
    { id: 'kw9', term: 'Buttery Soft', heat: 64, change_pct: 23, region: 'US', trend_series: series(44, 9), data_grade: DEMO, source: 'DEMO' },
    { id: 'kw10', term: 'Fit Check', heat: 86, change_pct: 11, region: 'US', trend_series: series(68, 4.5), data_grade: DEMO, source: 'DEMO' },
    { id: 'kw11', term: 'OOTD', heat: 90, change_pct: 4, region: 'US', trend_series: series(80, 1.8), data_grade: DEMO, source: 'DEMO' }
  ];

  /* ---------- Hashtag（DEMO） ---------- */
  const hashtags = [
    { id: 'ht1', tag: '#pilatesoutfit', video_count: 48200, views: 128000000, change_pct: 128, trend_series: series(30, 30), top_video_id: 'demo-v005', 切入方向: '普拉提场景穿搭 + 晨间氛围', data_grade: DEMO, source: 'DEMO' },
    { id: 'ht2', tag: '#squatproof', video_count: 31500, views: 96400000, change_pct: 86, trend_series: series(35, 22), top_video_id: 'demo-v001', 切入方向: '深蹲测试可视化证明', data_grade: DEMO, source: 'DEMO' },
    { id: 'ht3', tag: '#butterysoft', video_count: 27800, views: 81200000, change_pct: 64, trend_series: series(40, 17), top_video_id: 'demo-v006', 切入方向: '面料触感特写 + 真实体验', data_grade: DEMO, source: 'DEMO' },
    { id: 'ht4', tag: '#leggingsreview', video_count: 62100, views: 203000000, change_pct: 31, trend_series: series(55, 9), top_video_id: 'demo-v001', 切入方向: '横向测评 + 客观优缺点', data_grade: DEMO, source: 'DEMO' },
    { id: 'ht5', tag: '#athleisure', video_count: 89400, views: 341000000, change_pct: 18, trend_series: series(65, 5), top_video_id: 'demo-v005', 切入方向: '通勤到健身的多场景切换', data_grade: DEMO, source: 'DEMO' },
    { id: 'ht6', tag: '#fitcheck', video_count: 156000, views: 512000000, change_pct: 12, trend_series: series(72, 3), top_video_id: 'demo-v003', 切入方向: '转场式穿搭展示', data_grade: DEMO, source: 'DEMO' },
    { id: 'ht7', tag: '#gymwear', video_count: 113000, views: 388000000, change_pct: 8, trend_series: series(70, 2), top_video_id: 'demo-v002', 切入方向: '训练实拍 + BGM 卡点', data_grade: DEMO, source: 'DEMO' },
    { id: 'ht8', tag: '#workoutoutfit', video_count: 96700, views: 297000000, change_pct: -6, trend_series: series(68, -2), top_video_id: 'demo-v002', 切入方向: '完整训练穿搭方案', data_grade: DEMO, source: 'DEMO' }
  ];

  /* ---------- BGM（DEMO） ---------- */
  const bgms = [
    { id: 'bgm1', name: 'soft morning', author: '@ambientloop', music_url: 'https://www.tiktok.com/music/demo-soft-morning', video_count: 38200, change_pct: 214, trend_series: series(22, 45), scene: 'Lifestyle Vlog', recommend_level: 'S', rising: true, commercial: false, data_grade: DEMO, source: 'DEMO' },
    { id: 'bgm2', name: 'transition beat', author: '@creatorsound', music_url: 'https://www.tiktok.com/music/demo-transition-beat', video_count: 52700, change_pct: 167, trend_series: series(30, 36), scene: '穿搭转场', recommend_level: 'S', rising: true, commercial: true, data_grade: DEMO, source: 'DEMO' },
    { id: 'bgm3', name: 'Better Now (sped up)', author: 'Collective', music_url: 'https://www.tiktok.com/music/demo-better-now', video_count: 184000, change_pct: 92, trend_series: series(50, 20), scene: '健身展示', recommend_level: 'A', rising: true, commercial: false, data_grade: DEMO, source: 'DEMO' },
    { id: 'bgm4', name: 'pilates flow', author: '@calmsfx', music_url: 'https://www.tiktok.com/music/demo-pilates-flow', video_count: 19800, change_pct: 143, trend_series: series(18, 32), scene: '试穿测评', recommend_level: 'A', rising: true, commercial: true, data_grade: DEMO, source: 'DEMO' },
    { id: 'bgm5', name: 'unbox zoom', author: '@studiobeat', music_url: 'https://www.tiktok.com/music/demo-unbox-zoom', video_count: 26400, change_pct: 48, trend_series: series(35, 12), scene: '产品开箱', recommend_level: 'B', rising: false, commercial: true, data_grade: DEMO, source: 'DEMO' },
    { id: 'bgm6', name: 'corner vibe', author: '@lofihouse', music_url: 'https://www.tiktok.com/music/demo-corner-vibe', video_count: 142000, change_pct: -12, trend_series: series(70, -3), scene: 'Lifestyle Vlog', recommend_level: 'C', rising: false, commercial: false, data_grade: DEMO, source: 'DEMO' }
  ];

  const scenes = ['全部场景', '试穿测评', '健身展示', '穿搭转场', '产品开箱', 'Lifestyle Vlog'];

  /* ---------- BD 知识库（内容型，非采集数据） ---------- */
  const bdStages = [
    { id: 's1', name: '初次建联', desc: '第一次触达达人，目标是建立认知而非立刻成交。语气自然、简短、带个性化。', en: "Hey {name}! I came across your {content} video and genuinely loved it — especially the part where you {detail}. I'm with {brand}, a US activewear brand focused on {selling}. Would love to send you a free sample to try, no strings attached. Interested?", tips: '提到对方具体内容细节，避免群发感；首条不谈佣金。' },
    { id: 's2', name: '自我介绍及品牌介绍', desc: '达人表达兴趣后，用 2-3 句说清品牌定位与差异化。', en: "Quick intro: we're {brand}, an activewear brand built for {audience}. Our signature is {selling} — think {comparison} but at a more accessible price. We're now building our US creator community.", tips: '用一句差异化定位替代完整品牌故事。' },
    { id: 's3', name: '邀请合作', desc: '明确合作形式、权益与时间预期，给对方选择空间。', en: "Here's what we had in mind: we'd send you {product} for free, and if you love it, a short review video — totally your creative call. We can also do a paid collaboration if that works better for you. Which would you prefer?", tips: '同时给出寄样与付费两条路径，降低拒绝率。' },
    { id: 's4', name: '达人回复后的跟进', desc: '承接对方话头，推进到下一步具体动作。', en: "Glad it clicked! To move things forward, could you share your preferred size and shipping address? I'll get the package out within 2 business days and send you tracking.", tips: '把抽象兴趣转成具体可执行的一步。' },
    { id: 's5', name: '催促回复', desc: '对方未回时，礼貌提醒并提供台阶。', en: "Hey {name}, just floating this back to the top of your inbox — no pressure at all! If the timing isn't right, totally fine, just let me know and I'll close the loop. 😊", tips: '给对方"可以拒绝"的出口，反而提高回复率。' },
    { id: 's6', name: '催促视频发布', desc: '内容已交付但迟迟未发，避免施压感。', en: "Hope the product has been treating you well! Just checking in on the video timeline — is there anything you need from my side to make it easier? Happy to adjust anything.", tips: '先关心体验，再问进度，主动提供帮助。' },
    { id: 's7', name: '长期合作维护', desc: '合作后保持关系，为下一次合作铺垫。', en: "Thank you again — the video really resonated with our audience! We'd love to make this an ongoing thing. Would you be open to a monthly collab with a dedicated creator rate?", tips: '用数据反馈肯定对方，再提出长期框架。' },
    { id: 's8', name: '节日问候', desc: '节日期间的轻触达，不强行推销。', en: "Wishing you a great {holiday}! Hope you're getting some well-deserved rest. No need to reply — just wanted to say thanks for being part of our community this year.", tips: '明确"不用回复"，保持好感不增加负担。' },
    { id: 's9', name: '拒绝合作', desc: '婉拒时保留关系与未来可能性。', en: "Thanks so much for thinking of us! At the moment our creator budget is fully allocated for this quarter, so we can't make it work right now. I'd love to keep in touch and reach out when the next window opens.", tips: '给出具体原因 + 保留未来入口。' },
    { id: 's10', name: '结束合作', desc: '收尾时表达感谢，明确结算与后续。', en: "It's been great working with you! Everything on our side is settled — thank you for the strong content. We'd love to work together again down the road. Wishing you all the best!", tips: '确认结算完成，避免后续纠纷。' }
  ];

  const addressing = [
    { level: '初次 / 正式', formal: 'Hi {FirstName},', natural: 'Hey {FirstName},', warm: 'Hi {FirstName}!,', note: '首选用名字，不急着用昵称。' },
    { level: '有来有回 / 中性', formal: 'Hi {FirstName},', natural: 'Hey {FirstName},', warm: 'Hey {FirstName}!', note: '保持自然，不要突然升级亲昵度。' },
    { level: '长期合作 / 熟悉', formal: 'Hi {FirstName},', natural: 'Hey {FirstName},', warm: 'Hey {FirstName}!', note: '即便熟悉，商务正文仍建议用名字。' }
  ];

  const addressingWarning = '避免对所有达人统一使用 girl / babe / love / sis。这类称呼带有强烈亲昵与性别化色彩，在美国商务沟通中容易被解读为不专业或不尊重，尤其对不熟悉的对象。使用名字（FirstName）永远是最安全、最得体的默认选择。';

  const creatorTypes = [
    { id: 'ct1', name: '健身运动型', trait: '高频训练内容，粉丝以健身人群为主', topics: '训练效果、支撑力、排汗', selling: '专业性能 + 真实训练场景', video: '训练实拍 + 产品测评', first: '看到你的训练内容很专业，想寄一件我们的训练款给你实测。', advance: '先寄样体验，再谈付费内容，强调产品的专业背书。', tone: '专业' },
    { id: 'ct2', name: '瑜伽型', trait: '普拉提/瑜伽内容，调性舒缓', topics: '舒适度、延展性、裸感', selling: '面料触感 + 身心生活方式', video: '晨间流程 + 体式展示', first: '你的瑜伽日常很有感染力，我们的云感系列想请你体验。', advance: '以生活方式共鸣切入，弱化推销。', tone: '温和' },
    { id: 'ct3', name: '时尚穿搭型', trait: '注重搭配与美感，粉丝关注潮流', topics: '一衣多穿、色系搭配、显瘦', selling: '设计感 + 搭配延展性', video: '转场穿搭 + OOTD', first: '你的穿搭很有自己的风格，想邀请你试试我们的新品。', advance: '给足创作自由，强调视觉呈现。', tone: '轻松' },
    { id: 'ct4', name: '生活方式型', trait: '日常 vlog 氛围感强', topics: '全天候舒适、场景切换', selling: '融入生活的真实感', video: 'Lifestyle Vlog', first: '很喜欢你的日常氛围，想寄一件让你穿进 vlog 里。', advance: '长期合作优先，做品牌调性建设。', tone: '亲切' },
    { id: 'ct5', name: '产品测评型', trait: '客观对比，粉丝信任其判断', topics: '横向对比、性价比、优缺点', selling: '可验证的产品力', video: '深度测评 + 对比', first: '你之前的测评很客观，想寄我们的产品让你真实评价。', advance: '允许说缺点，换取可信度。', tone: '真诚' },
    { id: 'ct6', name: '素人型', trait: '粉丝少但互动真实，性价比高', topics: '真实体验、平价好物', selling: '真实感 +  low-risk 合作', video: '日常体验分享', first: '你的真实分享很打动人，想寄一件给你试试。', advance: '寄样起步，验证转化后再加投。', tone: '真诚' },
    { id: 'ct7', name: '腰部达人', trait: '10万-50万粉，性价比与质量平衡', topics: '垂类深耕、稳定输出', selling: '可控成本 + 稳定曝光', video: '垂类内容 + 产品植入', first: '很认可你在 {垂类} 的内容，想聊一个长期合作。', advance: '提供固定费用 + 佣金组合，谈月框。', tone: '专业' },
    { id: 'ct8', name: '头部达人', trait: '50万粉以上，议价能力强', topics: '品牌调性、独家性', selling: '品牌背书 + 规模曝光', video: '定制大片 + 多平台', first: '我们正在寻找能代表品牌调性的创作者，第一个想到你。', advance: '走正式商务流程，明确权益与独家条款。', tone: '商务' },
    { id: 'ct9', name: '高转化型达人', trait: '带货号，GMV 表现突出', topics: '转化话术、限时优惠', selling: '佣金 + 转化分成', video: '带货直播 + 短视频挂车', first: '看到你最近的带货数据很亮眼，想聊一个高佣合作。', advance: '以 ROI 为核心，用小预算测试再放量。', tone: '结果导向' }
  ];

  const negotiations = [
    { id: 'n1', title: '达人只接受付费合作', en: "Totally understandable! We can absolutely do a paid collaboration. To start, would you share your rate card and what's included? We're keen to find a format that works for both of us.", strategy: '先肯定，再了解报价结构；用"试合作"降低双方风险。' },
    { id: 'n2', title: '达人主动报价', en: "Thanks for sharing your rate! Let me take a look — could you break down what's included (video count, usage rights, timeline)? That helps me make the case internally.", strategy: '拆解报价构成，判断合理性，不立即答应或拒绝。' },
    { id: 'n3', title: '达人要求提高报价', en: "I hear you, and I want to be fair. Our budget has some room — could we meet at {number} with an added performance bonus if the video hits certain milestones? That way we both win.", strategy: '用阶梯/绩效奖金弥合差距，而非直接涨价。' },
    { id: 'n4', title: '达人拒绝免费寄样', en: "No worries at all — I completely understand. If gifting isn't your thing, we're happy to make it a paid post instead. Just let me know your rate and we'll take it from there.", strategy: '尊重立场，立即切换付费路径，不纠缠。' },
    { id: 'n5', title: '达人要求预付款', en: "We can do a 50% upfront / 50% on delivery split — that's pretty standard for us. Happy to put it in a simple agreement so everything's clear.", strategy: '用行业惯例的 50/50 方案，配书面协议降低风险。' },
    { id: 'n6', title: '达人只接受固定视频费用', en: "That works! We can keep it a flat fee for the video. We'd just ask for {usage rights} and a {timeline} delivery — sound fair?", strategy: '接受固定费用，但明确交付物与授权范围。' },
    { id: 'n7', title: '达人希望提高佣金', en: "I can look at the commission rate. What if we keep the base rate and add a higher commission tier for sales above {threshold}? That way your upside grows with performance.", strategy: '用阶梯佣金替代直接提高基础佣金。' },
    { id: 'n8', title: '达人暂时没有合作意向', en: "No problem at all — timing is everything! I'll leave the door open. If things change, just shoot me a message and we'll pick right back up.", strategy: '体面退出，保留未来入口，不追问原因。' }
  ];

  const copilotStyles = ['美国本土自然口语', '亲切友好', '专业商务', '高情商谈判', '简短直接'];

  /* ---------- 拉美 / 西语市场 BD 知识库（2026-12-10 新增）----------
   * 内容型数据（非采集），面向墨西哥/西班牙裔美国/拉美达人。
   * 礼仪、节日、作息与西语话术模板，均来自通用跨文化商务沟通惯例，标注为知识库建议。 */
  const marketCultures = {
    '美国': {
      label: '🇺🇸 美国 / 英语市场',
      greeting: 'Hi {FirstName}, 用名字直呼最安全；避免 girl/babe/love 等亲昵称呼。',
      holidays: ['Black Friday', 'Christmas', ' Thanksgiving', 'New Year'],
      schedule: '工作日 9:00–17:00 美东/太平洋时区分段跟进；周一上午与周五下午回复率偏低。',
      styleNote: '直接、结果导向，重视效率与明确权益。'
    },
    '拉美/西语': {
      label: '🌎 拉美 / 西语市场',
      greeting: '西语区更重视寒暄与关系建立：先用 "Hola {Nombre}, ¿cómo estás?" 问候，再进入正题；称呼用名字或 "tú"，正式场合用 "usted"。',
      holidays: ['Día de Reyes（1/6 主显节）', 'Carnaval（狂欢节，2–3 月）', 'Semana Santa（圣周，3–4 月）', 'Día de los Muertos（11/2 亡灵节）', 'Navidad（圣诞）'],
      schedule: '午休（siesta）文化：中午 12:00–15:00 常不回复；晚间 19:00–22:00 活跃度较高。周末家庭优先，尽量工作日联系。',
      styleNote: '关系先行、语气温暖；先建立信任再谈条件，避免过度催促显得失礼。'
    }
  };
  // 西语 BD 话术模板（问候/破冰/报价/催稿/长期合作）
  const spanishTemplates = [
    { id: 'es1', scene: '问候破冰', zh: '初次问候', es: '¡Hola {Nombre}! Vi tu último video y me encantó — especialmente {detalle}. Soy parte de {marca}, una marca de ropa deportiva de EE. UU. ¿Te gustaría que te enviara una muestra gratis?', tip: '先真诚夸具体内容，再提寄样；用 tú 拉近距离。' },
    { id: 'es2', scene: '建立关系', zh: '暖场寒暄', es: 'Espero que estés muy bien 😊 Antes de hablar de colaboración, quería decirte que admiro mucho tu contenido. ¡Gracias por compartirlo!', tip: '西语区重视关系，先寒暄再谈合作，不要一上来就报价。' },
    { id: 'es3', scene: '报价沟通', zh: '付费合作报价', es: 'Entiendo perfectamente. Nos encantaría hacer una colaboración pagada — ¿podrías compartir tu tarifa y qué incluye? Podemos empezar con un video y ver cómo va.', tip: '先肯定（Entiendo perfectamente），再问报价结构，避免直接压价。' },
    { id: 'es4', scene: '催稿跟进', zh: '礼貌催视频', es: '¡Hola {Nombre}! Espero que el producto te esté gustando 😊 Solo quería preguntar por el video — ¿hay algo que necesites de mi parte? Sin presión, avísame si necesitas más tiempo.', tip: '先关心体验、再问进度，明确「Sin presión（无压力）」降低抵触。' },
    { id: 'es5', scene: '长期合作', zh: '月度合作', es: 'Tu video conectó muchísimo con nuestra audiencia. Nos gustaría que esto sea algo continuo — ¿te interesaría una colaboración mensual con una tarifa especial para ti?', tip: '用数据反馈肯定对方，再提长期框架与专属报价。' },
    { id: 'es6', scene: '节日问候', zh: '拉美节日触达', es: '¡Feliz Día de Reyes! Espero que tengas unos días maravillosos con tu familia. No necesitas responder — solo quería agradecerte por ser parte de nuestra comunidad.', tip: '按拉美节日（主显节/亡灵节等）轻触达，明确「不用回复」保持好感。' }
  ];

  /* ---------- AI 今日机会推荐（演示） ---------- */
  const opportunities = [
    { id: 'o1', tag: '关键词机会', title: 'Pilates Outfit 周增 34%', desc: '普拉提场景内容处于上升期，建议做一条"晨间普拉提穿搭"视频切入。', action: '生成脚本' },
    { id: 'o2', tag: 'BGM 机会', title: 'soft morning 飙升 214%', desc: '氛围类 BGM 正在起势，适合 Lifestyle Vlog，建议尽早使用避开饱和。', action: '查看 BGM' },
    { id: 'o3', tag: '竞品机会', title: 'HALARA 深蹲测试爆款', desc: '竞品用"动作证明卖点"结构获得高互动，可用我们产品做同类可视化测试。', action: '拆解爆款' }
  ];

  const alerts = [
    { id: 'a1', level: 'high', text: 'BGM「soft morning」7 日增速 +214%，已进入爆发期' },
    { id: 'a2', level: 'mid', text: 'Hashtag #pilatesoutfit 视频数周增 128%，建议本周跟进' },
    { id: 'a3', level: 'low', text: '竞品 HALARA 新增 1 条百万播放视频（演示数据）' }
  ];

  const moduleStatus = [
    { name: '竞品视频', source: '人工核验导入（Phase 2 启用）', last: '2026-12-08 10:20', status: 'demo', note: '当前为演示数据，尚未接入真实采集' },
    { name: '趋势雷达', source: 'TikTok Creative Center 公开页（待接入）', last: '2026-12-08 10:20', status: 'demo', note: '当前为演示数据，采集需正常网络环境复测' },
    { name: 'BD 知识库', source: '内置知识库', last: '2026-12-08 10:20', status: 'ready', note: '内容型数据，已就绪（非采集数据）' },
    { name: 'AI Copilot', source: '独立 AI 配置（接口预留）', last: '—', status: 'pending', note: 'Phase 1 仅交互界面，回复为演示' }
  ];

  global.DEMO_DATA = {
    DEMO, META, SCHEMA, brands, contentTypes, videos, keywords, hashtags, bgms, scenes,
    bdStages, addressing, addressingWarning, creatorTypes, negotiations, copilotStyles,
    marketCultures, spanishTemplates,
    opportunities, alerts, moduleStatus
  };
})(window);
