export type Frame = {
  image: string;
  title: string;
  caption: string;
  clip?: "fur" | "larva" | "motion" | "pattern" | "vam";
  compare?: { image: string; before: string; after: string };
};

export type Project = {
  title: string;
  kind: string;
  role: string;
  description: string;
  slides: Frame[];
};

export const projects: Project[] = [
  {
    title: "终末地风格着色研究",
    kind: "个人研究 · Unreal Engine / HLSL",
    role: "角色实时着色与材质调试",
    description: "我使用已有的角色模型研究面部阴影和发丝高光，主要调整材质与光照。",
    slides: [
      { image: "character", title: "实时着色", caption: "按光向切换面部 SDF 的采样方向，用本侧与镜像侧的结果重建阴影阈值。头发和皮肤各自控制明暗过渡。" },
      { image: "normals", title: "球形法线", caption: "两位角色各自跟随自己的球心。彩色区域表示法线方向，方便在同一画面中检查头发的体积是否相互干扰。" },
      { image: "highlights", title: "发丝高光 · 正面", caption: "用两组偏移的切线近似主次高光，分别调节宽度与强度。调试色用于区分两组高光的覆盖范围。" },
      { image: "side", title: "发丝高光 · 侧面", caption: "切到斜侧视角，观察高光带沿发束延伸时的连续性，再通过遮罩和受光权重限制亮部。" },
    ],
  },
  {
    title: "山神熊猫 · Shell Fur",
    kind: "VR 项目 · Unreal Engine",
    role: "角色制作与毛发材质",
    description: "短毛需要在近景里显出毛流，拉远时又要保住干净的卡通轮廓。我分区控制脸颊、下巴和额头的毛发生长方向。",
    slides: [
      { image: "fur", title: "角色毛发表现", clip: "fur", caption: "分层外壳沿生长方向偏移。毛根保持固定，风力主要作用于毛尖，配合从根到梢的色差表现厚度。" },
      { image: "groom", title: "分区调整", caption: "在材质实例里调节毛长、密度和方向，重点查看耳缘和脸颊处的轮廓。" },
      { image: "nodes", title: "材质节点", caption: "UE 材质编辑器中的连接。按面部区域混合方向向量，再叠加外壳位移和背光响应。" },
    ],
  },
  {
    title: "MD → Blender 服装拓扑工具",
    kind: "工具开发 · Python / bpy",
    role: "高低模映射、接缝与 UV 处理",
    description: "服装重新布线以后，怎样保留原先的褶皱和穿着形态？工具利用高低模共有的 UV，反查每个新顶点在三维服装表面的位置。",
    slides: [
      { image: "pattern", title: "高低模对照", caption: "左侧是服装的穿着形态，右侧显示重建后的低模布线。工作流参考 OldHE0206 的 MD_Tool，工具在 Blender 中实现。" },
      { image: "uv", title: "UV 空间反查", caption: "在 UV 空间查找最近的源三角形，检查距离阈值，再用重心权重插值对应的三维坐标。" },
      { image: "topology", title: "低模结构", caption: "平面板片和三维模型保留对应关系，能直接检查肩线、后背和腋下的走线。" },
      { image: "seams", title: "接缝与厚度", caption: "由 MD 的 XML 缝线记录定位边界。按面角保留 UV，为生成的侧壁铺设条带 UV。" },
      { image: "pattern", title: "工具操作演示", clip: "pattern", caption: "演示板片匹配、模型重建和接缝处理。" },
    ],
  },
  {
    title: "爆笑虫子 · 多状态材质",
    kind: "团队项目 · VR 大空间",
    role: "角色材质与状态混合",
    description: "同一个角色，脸部可以先变色，躯干仍保留原本的质感。我用分区遮罩分别控制面部、躯干和四肢的颜色、光泽与表面细节。",
    slides: [
      { image: "larva", title: "状态切换", clip: "larva", caption: "项目使用授权 IP 角色。这里展示的是材质状态和参数过渡。" },
      { image: "blue", title: "蓝色状态", caption: "细碎的亮点分布在蓝色表面，眼睛和嘴部的轮廓依然清晰。" },
      { image: "burn", title: "深色状态", caption: "压低局部明度，借助表面反光保留躯干的体积和分节。" },
      { image: "mix", title: "状态叠加", caption: "比较两种状态混合时的颜色和反射变化，检查分区交界位置的过渡。" },
    ],
  },
  {
    title: "VAM / DAZ 材质重建",
    kind: "工具开发 · Blender / Python",
    role: "贴图匹配与材质节点重建",
    description: "不同角色的贴图命名和通道约定各不相同。工具先识别身体部位和贴图用途，再自动建立节点连接，合并重复的材质槽。图中角色为测试素材。",
    slides: [
      { image: "vam", title: "八套角色测试", caption: "并排查看八套角色的材质恢复结果，检查眼睛、睫毛、嘴部和肤色贴图的匹配情况。" },
      {
        image: "material", title: "材质重建前后",
        compare: { image: "white", before: "重建前", after: "重建后" },
        caption: "对照同一模型和下方的节点。工具复用已有贴图，将法线贴图作为非颜色数据接入 Normal Map 节点，再将光泽度反相后接入粗糙度。",
      },
      { image: "vam", title: "材质恢复演示", clip: "vam", caption: "对照贴图连接前后的材质节点和角色表面变化。" },
    ],
  },
  {
    title: "陶寺 · 动捕重定向",
    kind: "团队项目 · MetaHuman / Noitom",
    role: "数字人物制作与动作清理",
    description: "我参与数字人物制作、MetaHuman 转换和动捕清理。用三路同步画面检查同一段表演从原始动作到目标骨架的变化。",
    slides: [
      { image: "motion", title: "跨骨架重定向", clip: "motion", caption: "从左到右依次是原始动作、骨架映射和目标角色。示例角色用于演示重定向流程。" },
      { image: "pose", title: "姿态对照", caption: "在同一时间点对照动作源和目标角色，检查抬手时的重心、肩部方向和手臂姿态。" },
    ],
  },
  {
    title: "梵音龙吟 · 普陀仙境",
    kind: "团队项目 · VR 交互场景",
    role: "模型美术、材质制作与资产整理",
    description: "从殿外的云海到殿内金龙，场景里的金属、石材和光线共同引导视线。我参与场景模型与材质制作，重点处理金色表面的层次。",
    slides: [
      { image: "temple", title: "金龙与殿内空间", caption: "高光沿着鳞片的起伏移动，暗部保留形体，让金龙从殿内背景中分离出来。" },
      { image: "outside", title: "殿外", caption: "以屋檐、云海和远处圣像建立从近到远的空间层次。" },
      { image: "hall", title: "殿内", caption: "比较圣像和背景经文的明度，控制环境中最亮的区域。" },
      { image: "dragon", title: "金龙材质", caption: "项目中的 UE 材质网络。结合基础颜色、法线纹理和表面反射控制金属质感。" },
    ],
  },
];
