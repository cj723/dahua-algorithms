// 理解动画开始前、代码执行的第 1 步。预览只读取示例输入，不提前写入变量或推进时间轴。
'use strict';
(() => {
  const {layouts:L,ink,soft,blue,mint,gold,clamp}=Stage;
  const questions={
    '00-1t':'从 1 加到 10，每加一次，sum 会变成多少？',
    '00-2t':'从 1 加到 10，首尾配对能省下哪些计算？',
    '01-1t':'从左到右找 70，需要比较几次？',
    '01-2t':'第一轮相邻比较后，最大的数会移到哪里？',
    '01-3t':'什么时候可以提前结束冒泡排序？',
    '01-4t':'第一轮要把哪个数换到最左边？',
    '02-1t':'找 3 和找 0，各要比较几次？',
    '02-2t':'基准值怎样影响两边子数组的长度？',
    '02-3t':'只用一个临时变量，怎样把数组反过来？',
    '02-4t':'合并两个有序区间时，临时数组存了什么？',
    '02-5t':'连续插入 10 个元素，哪些时候需要扩容？',
    '03-1t':'数组怎样一分为二，再合并成有序序列？',
    '03-2t':'一次分区后，基准值会落在哪里？',
    '03-3t':'拆成高位和低位后，怎样少做一次乘法？',
    '04-1t':'先找 8，第一次比较能排除哪一半？',
    '04-2t':'找到 2 之后，怎样确定它第一次出现的位置？',
    '04-3t':'找到 2 之后，怎样确定它最后一次出现的位置？',
    '04-4t':'数组旋转过，怎样判断 0 在哪一侧？',
    '04-5t':'根据数值分布，能估出 30 的位置吗？',
    '04-6t':'查找 8 时，哪些节点可以直接跳过？',
    '04-7t':'用斐波那契数分割区间，怎样找到 13？',
    '04-8t':'按顺序在 5 天内运完，最小载重量是多少？',
    '05-1t':'每个数字出现了几次？',
    '05-2t':'怎样让相同分数的记录保持原来的顺序？',
    '05-3t':'按个位、十位、百位依次排序，数组怎样变化？',
    '05-4t':'这些小数会被分到哪些桶里？',
    '06-1t':'排序后，两位同分同学的先后次序会变吗？',
    '06-2t':'归并过程中，哪些元素需要暂存？',
    '06-3t':'内存一次放不下所有数字，怎样完成排序？',
    '06-4t':'间隔逐渐缩小时，哪些元素会交换位置？',
    '06-5t':'建好大根堆后，怎样依次取出最大值？',
    '06-6t':'输入接近有序时，快速排序怎样选择策略？',
    '06-7t':'把 2 插入左侧有序区间，谁需要让位？',
    '07-1t':'活动时间不能重叠，最多能参加几场？',
    '07-2t':'按出现频率，哪两个字符会最先合并？',
    '07-3t':'依次选择最短的边，怎样避免成环？',
    '08-1t':'每次走 1 或 2 级，哪些子问题会重复计算？',
    '08-2o':'爬 40 级台阶，哪些结果可以直接复用？',
    '08-3t':'从小问题出发，怎样一步步算到第 10 级？',
    '08-4t':'只保存前两个结果，能算到第 10 级吗？',
    '08-5t':'凑出 6 元，最少需要几枚硬币？',
    '08-6t':'凑出 11 元，最少需要几枚硬币？',
    '08-7t':'每件物品最多选一次，怎样让总价值最大？',
    '08-8t':'两个字符串的最长公共子序列有多长？',
    '08-9t':'沿着长度表往回走，能还原出哪些字符？',
    '09-1t':'把左边的单词变成右边，最少需要几步？',
    '09-2t':'怎样加括号，标量乘法次数最少？',
    '09-3t':'以每个数结尾的递增子序列最长有多长？',
    '09-4t':'每读入一个数，怎样更新最小末尾值？',
    '09-5t':'把背包表压缩成一行，为什么要倒序更新？',
    '09-6t':'怎样用 4 个二进制位记录访问过的城市？',
    '10-1t':'每个数只能用一次，一共有多少种排列？',
    '10-2t':'怎样通过交换和复原生成所有排列？',
    '10-3t':'每个数都可以选或不选，能得到哪些子集？',
    '10-4t':'怎样放下 4 个互不攻击的皇后？',
    '10-5t':'如何快速判断列和对角线上有没有皇后？',
    '10-6t':'第一个空格能填什么？走不通时怎样退回？',
    '11-1t':'哪些选择即使算到最好，也无法超过当前最优解？',
    '11-2t':'怎样排除不可能更短的旅行路线？',
    '12-1t':'哪些顶点可以互相到达？',
    '12-2t':'从顶点 0 到顶点 4，最多能送出多少流量？',
    '12-3t':'遇到冲突时，怎样重新安排配对？',
    '13-1t':'从顶点 0 出发，下一步确定哪个顶点的距离？',
    '13-2t':'用最小堆怎样更快取出最近的顶点？',
    '13-3t':'有负权边时，多轮松弛怎样缩短距离？',
    '13-4t':'距离变短后，哪些顶点需要重新入队？',
    '13-5t':'允许经过一个新中转点，哪些路径会变短？',
    '13-6t':'自身、直达和不可达的距离分别怎样填写？',
    '13-7t':'怎样结合已走距离和剩余距离的估计值选路？',
    '14-1t':'匹配失败时，下一次从哪里重新比较？',
    '14-2t':'每个位置失配后，可以保留多长的前缀？',
    '14-3t':'失配后，怎样让主串指针不回头？',
    '14-4t':'哪些回退位置一定会再次失配？',
    '14-5t':'怎样用滚动哈希排除不匹配的窗口？',
    '14-6t':'查找完整单词和查找前缀有什么区别？',
    '14-7t':'扫描一遍文本，能同时找到哪些模式串？',
    '15-1t':'合并两个集合后，怎样判断它们是否连通？',
    '15-2t':'查找根节点时，哪些路径会被压短？',
    '15-3t':'合并两棵树时，哪棵树应该接到另一棵下面？',
    '15-4t':'1 和 2、2 和 3 成为朋友后，谁在同一个圈子？',
    '15-6t':'线段树怎样把数组拆成区间？',
    '15-7t':'第 6 个数加 3，哪些区间的和需要更新？',
    '15-8t':'查询区间 [3, 7]，需要合并哪些节点？',
    '15-9t':'修改一个数前后，区间 [3, 7] 的和怎样变化？',
    '15-10t':'最低位的 1 代表多大的数？',
    '15-11t':'前 7 个数的和，可以由哪几段相加得到？',
    '15-12t':'第 5 个数加 10 后，哪些前缀和会改变？',
    '16-1t':'每次消去最低位的 1，需要几次才能清零？',
    '16-2t':'哪些数的二进制表示中只有一个 1？',
    '16-3t':'不用临时变量，怎样交换两个数？',
    '16-4t':'怎样用一个二进制位记录一位同学是否到场？',
    '16-5t':'为什么能确定元素不存在，却只能说可能存在？',
    '16-6t':'怎样用二进制位添加和移除权限？',
    '16-7t':'如何记录已访问的城市，找出最短环路？',
    '17-1t':'50 人中至少两人同生日的概率有多大？',
    '17-2t':'随机选出的基准值会把数组分成哪两段？',
    '17-3t':'数据依次到达，怎样让每个元素有相同的入选机会？',
    '17-4t':'随机撒点，怎样估算圆周率？',
    '17-5t':'不排好整个数组，怎样找到第 3 小的数？',
    '18-1t':'谁的评分习惯和你更相似？',
    '18-2t':'网页之间的链接怎样影响排名？',
    '18-3t':'怎样用已经出现过的片段压缩这串字符？',
    '18-4t':'从路口 0 出发，到各个路口的最短路有多长？',
    '18-5t':'从 0 出发，怎样一步步靠近函数最低点？',
    '18-6t':'同一个函数，为什么一种步长收敛，另一种发散？',
    '19-1t':'改变指针方向前，要先保存哪个节点？',
    '19-2t':'快慢指针相遇后，怎样找到环的入口？',
    '19-3t':'怎样利用队列逐层访问这棵树？',
    '19-4t':'两次查询的最近公共祖先分别是谁？',
    '20-1t':'不能选相邻的房屋，最多能拿到多少？',
    '20-2t':'只买卖一次，在哪两天交易收益最大？',
    '20-3t':'凑出 11 元，怎样用最少的硬币？',
    '21-1t':'和至少为 7 的连续子数组，最短有多长？',
    '21-2t':'哪两个数相加等于 9？',
    '21-3t':'怎样找到链表中点和倒数第 2 个节点？',
    '21-4t':'哪三个数相加等于 0？',
    '21-5t':'每个数右边第一个比它大的数是什么？',
    '21-6t':'怎样用两次前缀和查询求出区间 [1, 3] 的和？',
    '21-7t':'把下标 1 到 3 的数都加 10，需要修改哪些差分值？'
  };

  // 没有直接对应的数值数组时，用该 C 示例的输入、关系或公式引出问题。
  const examples={
    '02-5t':'初始容量 2    ·    插入 10 次',
    '03-3t':'1234  ×  5678  =  ?',
    '04-6t':'1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 9',
    '06-1t':['张三 658   ·   李四 658','王五 600   ·   赵六 701'],
    '06-3t':'20 个数    ·    每次读入 10 个',
    '07-1t':'11 场活动    ·    1 个场地',
    '07-3t':'4 个顶点    ·    6 条边',
    '08-1t':'6 级台阶    /    10 级台阶',
    '08-2o':'f(40)  =  f(39) + f(38)',
    '08-3t':'f(1)   →   f(2)   →   …   →   f(10)',
    '08-4t':'f(n)  =  f(n − 1) + f(n − 2)',
    '08-7t':['背包容量 4','重量   1，4，3，1','价值   1500，3000，2000，2000'],
    '08-8t':'ABCB      BDCAB','08-9t':'ABCB      BDCAB',
    '09-1t':'horse    →    ros',
    '09-2t':['A₁  ×  A₂  ×  A₃  ×  A₄','10×100    100×5    5×50    50×1'],
    '09-5t':'二维表    →    两行    →    一行',
    '09-6t':'4 座城市    ·    4 个二进制位',
    '10-4t':'4 × 4 棋盘    ·    4 个皇后','10-5t':'4 × 4 棋盘    ·    4 个皇后',
    '11-1t':'4 件物品    ·    背包容量 15',
    '11-2t':'A    B    C    D    E',
    '13-1t':'起点 0    ·    5 个顶点','13-2t':'起点 0    ·    5 个顶点',
    '13-3t':'0 → 1    权重 −1','13-4t':'0 → 1    权重 −1',
    '13-5t':'i   →   k   →   j','13-6t':'5 个顶点    ·    5 × 5 距离表',
    '13-7t':'起点 0    →    终点 4',
    '14-1t':['ABABDABACDABABCABAB','ABABCABAB'],
    '14-2t':'ABABCABAB','14-4t':'ABABCABAB',
    '14-6t':'apple    app    ape    bat',
    '14-7t':['xabcdex','abc    bcd    cde'],
    '15-1t':'1     2     3     4     5     6','15-2t':'5   →   4   →   3   →   2   →   1',
    '15-3t':'1     2     3     4     5     6','15-4t':'1     2     3     4',
    '15-10t':'6     8     12     7',
    '16-1t':'0     7     15     42','16-2t':'1     2     8     10     0',
    '16-3t':'a = 5     ⇄     b = 3','16-4t':'学号    1，5，100，999999',
    '16-5t':'苹果     香蕉     橙子','16-6t':'读权限    ·    写权限',
    '16-7t':'4 座城市    ·    访问一次后回到起点',
    '17-1t':'50 人    ·    100000 次试验','17-3t':'100 个元素    ·    抽取 5 个',
    '17-4t':'π  ≈  4 × 圆内点数 ÷ 总点数',
    '18-1t':'你     小明     小红','18-2t':'A     B     C     D',
    '18-3t':'ABCDABCDABCDABCD','18-4t':'6 个路口    ·    从 0 出发',
    '18-5t':'y = (x − 3)²','18-6t':'学习率  0.1    /    1.1',
    '19-1t':'1   →   2   →   3   →   4   →   5',
    '19-2t':['1   →   2   →   3   →   4   →   5','节点 5 的后继是节点 3'],
    '19-3t':'根节点 3    ·    左孩子 9    ·    右孩子 20',
    '19-4t':'6 和 2      /      6 和 8',
  };
  examples['14-3t']=examples['14-5t']=examples['14-1t'];
  examples['21-3t']=examples['19-1t'];

  // 两个模式的例子并不总是相同。仅当问题也适用于动画时才沿用执行预览的问题。
  const conceptQuestions={
    '00-1c':'从 1 加到 6，每次加完，和是多少？',
    '00-2c':'从 1 加到 6，怎样配对能算得更快？',
    '01-2c':'只比较相邻的两个数，怎样把数组从小到大排好？',
    '01-3c':'数组已经有序，还需要一轮轮比较下去吗？',
    '01-4c':'要从小到大排序，第一轮该把谁放在最左边？',
    '02-2c':'同样多的数据，为什么快速排序有时会慢很多？',
    '02-4c':'归并排序需要多少额外空间？',
    '02-6o':'能否写一个程序，判断任意程序对给定输入会不会停机？',
    '02-7o':'数据量从 10 增加到 1000，运算步数会怎样增长？',
    '03-2c':'以 6 为基准，怎样把较小和较大的数分到两边？',
    '04-1c':'要在有序数组中找到 45，第一次比较能排除哪一半？',
    '04-2c':'数组中有多个 2，怎样找到第一个 2？',
    '04-3c':'数组中有多个 5，怎样找到最后一个 5？',
    '04-5c':'这些数等间距排列，能直接估出 80 的位置吗？',
    '04-8c':'按给出的重量顺序，5 天内运完包裹至少需要多大载重？',
    '05-1c':'只统计每个数出现的次数，能把它们从小到大排好吗？',
    '05-3c':'每轮只看一个数位，怎样把这些整数从小到大排好？',
    '05-4c':'怎样按数值范围分桶，再把这些整数从小到大排好？',
    '06-1c':'按分数排序后，张三和李四还能保持原来的先后顺序吗？',
    '06-3c':'内存一次只能读入 5 个数，怎样排好这 15 个数？',
    '06-6c':'怎样选择基准、控制递归深度，让快速排序更稳？',
    '07-1c':'活动的起止时间如下，时间不能重叠，最多能参加几场？',
    '07-2c':'已知各字符的出现次数，怎样让编码的总长度最短？',
    '07-3c':'边上的数字是造价，怎样用最低成本连通所有地点？',
    '08-1c':'每次爬 1 级或 2 级，爬上 5 级台阶有几种走法？',
    '08-3c':'每次爬 1 级或 2 级，怎样逐级算出到第 5 级的走法数？',
    '08-4c':'每次爬 1 级或 2 级，只记两个数能算出到第 5 级的走法数吗？',
    '08-7c':'背包容量为 4，每件限选一次，怎样让总价值最大？',
    '08-9c':'两个字符串中，能按原顺序选出的最长公共子序列是什么？',
    '09-1c':'每次插入、删除或替换一个字母，最少几步能完成转换？',
    '09-3c':'保持原有顺序，最多能选出几个严格递增的数？',
    '09-4c':'怎样用二分查找加快计算最长递增子序列的长度？',
    '09-5c':'背包容量为 4，每件限选一次，只用一行表能求出最大价值吗？',
    '09-6c':'从 A 出发，每座城市只去一次再回到 A，最短路程是多少？',
    '10-4c':'在棋盘上放 4 个皇后，怎样让它们不同行、不同列、不同对角线？',
    '10-5c':'每行放一个皇后，怎样快速判断列和对角线上有没有冲突？',
    '10-6c':'每行、每列和每个九宫格都要填齐 1 到 9，怎样补全这盘数独？',
    '11-1c':'要让背包总价值最大，哪些选择可以提前排除？',
    '11-2c':'要找遍访五座城市的最短往返路线，哪些分支可以排除？',
    '12-2c':'边上的数字是容量，从 S 到 T 最多能送出多少流量？',
    '12-3c':'每门课只有一个名额，最多能让几位同学选到喜欢的课？',
    '13-1c':'从 A 到 F，走哪条路的总距离最短？',
    '13-2c':'从 A 到 F 找最短路，怎样快速选出下一个最近的点？',
    '13-3c':'有负权边时，怎样求出从 A 到各点的最短距离？',
    '13-4c':'从 A 出发，怎样只用队列中的点更新最短距离？',
    '13-5c':'从 A 到 D，经过中转点会比直达更短吗？',
    '13-6c':'求任意两点之间的最短路，初始距离表该怎样填？',
    '13-7c':'从 A 到 F，怎样利用剩余距离的估计值搜索最短路？',
    '14-1c':'下面的短串第一次出现在长串的什么位置？',
    '14-3c':'怎样在长串中找到短串，又不让主串指针回头？',
    '14-5c':'怎样用哈希值快速找出短串在长串中的位置？',
    '14-6c':'字典里有单词 apex 吗？有以 ap 开头的词吗？',
    '15-1c':'把 1 和 2、2 和 3 依次合并，怎样判断 1 和 3 是否同组？',
    '15-3c':'合并这些集合时，怎样避免树越长越高？',
    '15-5o':'按升序插入这些数，怎样避免二叉搜索树退化成一条链？',
    '15-9c':'不用逐个相加，怎样求出第 3 到第 7 个数的和？',
    '15-10c':'下标为 6 和 8 的节点各自负责多长的区间？',
    '15-12c':'求出前 7 项的和后，修改第 5 项要更新哪些节点？',
    '16-1c':'42 的二进制表示中有几个 1？',
    '16-2c':'8 和 10，怎样用位运算判断谁是 2 的幂？',
    '16-4c':'怎样用一个字节记录 0 到 7 中的数字 5 已经出现？',
    '16-5c':'只存一串二进制位，能判断哪些单词一定没出现过吗？',
    '16-6c':'怎样用位运算给用户添加写权限，再移除读权限？',
    '17-1c':'一个班里至少两人同一天过生日的概率有多大？',
    '17-3c':'数据依次到达，总数未知，怎样公平地抽出 3 个？',
    '17-4c':'往正方形内随机撒点，怎样利用四分之一圆估算圆周率？',
    '18-4c':'从路口 A 到路口 F，怎么走最近？',
    '18-6c':'从同一点出发，两种学习率会怎样影响下降过程？',
    '19-1c':'怎样让链表中的节点顺序完全反过来？',
    '19-2c':'沿着指针一直走，会形成环吗？入口在哪里？',
    '19-4c':'6 和 2 的最近公共祖先是谁？换成 6 和 8 呢？',
    '20-1c':'每间房里的金额如下，不能选相邻的房间，最多能拿到多少？',
    '20-2c':'已知每天的股价，只能先买后卖一次，哪两天交易赚得最多？',
    '20-3c':'每种硬币不限数量，凑出 6 元最少要用几枚？',
    '21-6c':'下标从 0 开始，怎样快速求出下标 1 到 3 的元素之和？',
    '22-1o':'用一根橡皮筋圈住所有点，绷紧后会碰到哪些点？',
    '22-2o':'这两个正整数的最大公约数是多少？'
  };

  const conceptExamples={
    '02-2c':['两边长度接近','每次划分都只有一边非空'],
    '02-5c':examples['02-5t'],
    '02-6o':['程序 P   +   输入 x','停机  /  一直运行？'],
    '02-7o':'n = 10    →    100    →    1000',
    '04-6c':examples['04-6t'],
    '09-2c':examples['09-2t'],
    '11-1c':['物品   A    B    C','每件只能选一次或不选'],
    '11-2c':'A    →    { B, C, D, E }    →    A',
    '13-5c':['A  →  B  →  C  →  D','各段距离    5     3     1','A  →  D     直达距离 10'],
    '13-6c':examples['13-6t'],
    '14-6c':'app     apple     ape     bat',
    '14-7c':examples['14-7t'],
    '15-1c':examples['15-1t'],'15-2c':examples['15-2t'],
    '15-3c':'{1, 2}      {3, 4}      {5, 6}','15-4c':examples['15-4t'],
    '15-10c':['6   →   110','8   →   1000'],
    '16-1c':'42   =   101010₂','16-2c':['8    =    1000₂','10   =    1010₂'],
    '16-3c':examples['16-3t'],
    '16-5c':['插入    apple    banana','查询    grape    apple    peach'],
    '16-6c':['初始权限    读','0001'],
    '17-1c':'23 人    /    50 人',
    '18-5c':examples['18-5t'],
    '18-6c':['y = (x − 3)²','学习率    0.1    /    0.8']
  };

  function exampleText(s,text,y,h){
    const rows=Array.isArray(text)?text:[text];
    const dy=Math.min(46,h/rows.length);
    rows.forEach((t,i)=>s.text('example'+i,t,s.cx,y+(i-(rows.length-1)/2)*dy,s.w-4,Math.min(s.small?22:30,dy*.74),i?mint:gold,650));
    s.description+='，'+rows.join('，');
  }

  function exampleArray(s,arr,y,h,labels){
    const cols=Math.max(1,Math.floor(s.w/(Math.max(...arr.map(v=>String(v).length))*10+12)));
    const rows=Math.ceil(arr.length/cols), count=Math.ceil(arr.length/rows);
    const dy=Math.min(labels?82:60,h/rows);
    for(let r=0;r<rows;r++){
      const i=r*count, part=arr.slice(i,i+count);
      const cy=y+(r-(rows-1)/2)*dy;
      const pos=s.row('sample'+r,part,cy+(labels?10:0),{h:Math.min(48,dy-(labels?26:6)),max:68,style:()=>[blue,1]});
      if(labels)part.forEach((_,j)=>s.text('tag'+(i+j),labels[i+j],pos(j),cy-dy*.32,Math.min(68,s.w/part.length),14,soft));
    }
    s.description+='，'+arr.join('，');
  }

  function problem(s,top,h){
    const {algo:a,cx,w}=s, id=a.demoId;
    const v=a.steps[0].vars, d=v.concept||{};
    const y=top+h/2;
    // 只为当前画布划定题图区。首帧的指针、答案及已选路径不进入预览。
    Object.assign(s,{top,h,cy:y,bottom:top+h});
    const text=t=>exampleText(s,t,y,h);
    const array=(arr,labels)=>exampleArray(s,arr,y,h,labels);
    if(conceptExamples[id])return text(conceptExamples[id]);
    if(v.tree)return L.tree(s,v.tree);
    if(v.list)return L.list(s,v.list,v.entry);
    switch(d.kind){
      case 'sum_demo':
        return text(Array.from({length:d.n},(_,i)=>i+1).join(' + ')+' = ?');
      case 'space_compare':return array(d.array);
      case 'array_process':return array(d.values);
      case 'merge_sort':return array(d.nodes[0].values);
      case 'karatsuba':return text(d.x+'  ×  '+d.y+'  =  ?');
      case 'answer_search':return array(d.weights);
      case 'distribution_sort':return array(d.items);
      case 'stable_counting':return array(d.original.map(o=>o.value),d.original.map(o=>'#'+o.id));
      case 'stability_compare':return array(d.bubble.map(t=>t.split(' ')[1]),d.bubble.map(t=>t.split(' ')[0]));
      case 'external_sort':
        return d.runs.forEach((row,i)=>exampleArray(s,row,y+(i-1)*Math.min(64,h/3),h/3));
      case 'activity_selection':{
        const cols=s.small?3:4,rows=Math.ceil(d.activities.length/cols);
        const dy=Math.min(48,h/rows),dx=Math.min(154,w/cols);
        d.activities.forEach(({id,start,end},i)=>{
          const x=cx+(i%cols-(cols-1)/2)*dx,cy=y+(Math.floor(i/cols)-(rows-1)/2)*dy;
          s.tile('event'+i,id+'   '+start+'–'+end,x,cy,dx-6,dy-5,blue,1,17);
          s.description+='，'+id+' 从 '+start+' 到 '+end;
        });
        return;
      }
      case 'huffman':return array(d.heap.map(t=>t.slice(1)),d.heap.map(t=>t[0]));
      case 'shortest_path':case 'kruskal':case 'bitmask_tsp':case 'tarjan_scc':case 'max_flow':case 'pagerank':
        return L.problemGraph(s,d);
      case 'hungarian_matching':
        return text(Array.from({length:d.left},(_,i)=>'学生 '+String.fromCharCode(65+i)+'    →    课程 '+d.edges.filter(([u])=>u===i).map(([,j])=>j+1).join('、')));
      case 'n_queens':{
        const size=Math.min(w,h,232)/d.n;
        for(let i=0;i<d.n;i++)for(let j=0;j<d.n;j++){
          s.box('square'+i+j,cx+(j-(d.n-1)/2)*size,y+(i-(d.n-1)/2)*size,size-1,size-1,blue,(i+j)%2?1:-1,3);
        }
        return;
      }
      case 'sudoku':return puzzle(s,d.givens,y,h);
      case 'string_match_concept':return text([d.text,d.pattern]);
      case 'kmp_table':return array([...d.pattern]);
      case 'red_black_tree':return array(d.nodes.map(n=>n.label));
      case 'segment_tree':{
        const leaves=d.nodes.filter(n=>/^\[(\d+),\1\]$/.test(n.label));
        return array(leaves.map(n=>n.value),leaves.map((_,i)=>i+1));
      }
      case 'fenwick':return array(d.values);
      case 'reservoir_sampling':return array(d.stream);
      case 'monte_carlo':return L.monte_carlo(s,d);
      case 'lz77':return array(d.text);
      case 'convex_hull':{
        const xs=d.points.map(p=>p[0]),ys=d.points.map(p=>p[1]);
        const l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...ys),b=Math.max(...ys);
        const scale=Math.min((w-20)/(r-l),(h-20)/(b-t));
        return d.points.forEach(([px,py],i)=>s.dot('point'+i,cx+(px-(l+r)/2)*scale,y+(py-(t+b)/2)*scale,5,blue));
      }
      case 'euclid':return text(d.a+'      '+d.b);
    }
    switch(id){
      case '08-1c':case '08-3c':case '08-4c':{
        const size=Math.min(58,w/5,h/3);
        for(let i=0;i<5;i++){
          const x=cx+(i-2)*size,cy=y+(2-i)*size*.5;
          s.tile('stair'+i,i+1,x,cy,size-2,size*.66,blue,1);
        }
        s.description+='，5 级台阶';
        return;
      }
      case '08-5c':case '08-6c':case '20-3c':
        return array((d.values||[1,3,4]).map(n=>n+' 元'));

      case '08-8c':case '08-9c':return text([d.rowLabels.slice(1).join(''),d.colLabels.slice(1).join('')]);
      case '09-1c':return text(d.rowLabels.slice(1).join('')+'    →    '+d.colLabels.slice(1).join(''));
      case '10-1c':case '10-2c':case '10-3c':return array([1,2,3]);
      case '16-4c':return array(d.labels);
      case '08-7c':case '09-5c':case '18-1c':{
        const rows=id==='18-1c'
          ? [['评分',...d.colLabels],...d.grid.map((row,i)=>[d.rowLabels[i],...row])]
          : [['物品','吉他','音响','笔记本','手机'],['重量',1,4,3,1],['价值',1500,3000,2000,2000]];
        const dy=Math.min(h/rows.length,45);
        rows.forEach((row,i)=>s.row('table'+i,row,y+(i-(rows.length-1)/2)*dy,{max:88,h:dy-4,style:j=>i&&j?[blue,1]:[soft,-1]}));
        s.description+='，'+rows.map(r=>r.join(' ')).join('，');
        return;
      }
      case '21-5c':return array([2,1,2,4,3]);
      case '21-6c':case '21-7c':return array(d.grid[d.rowLabels.indexOf('nums')].filter(n=>n!==''),d.colLabels);
      default:return Array.isArray(d.values)?array(d.values):text(a.title);
    }
  }


  function puzzle(s,grid,y,h){
    const d=Math.min(s.w/9,h/9,38);
    const first=grid.flat().indexOf(0);
    for(let i=0;i<9;i++)for(let j=0;j<9;j++){
      const x=s.cx+(j-4)*d,cy=y+(i-4)*d;
      const group=(Math.floor(i/3)+Math.floor(j/3))%2;
      const id='given'+i+'-'+j;
      const active=first===9*i+j;
      s.box(id,x,cy,d-1,d-1,active?gold:group?blue:soft,active?1:group?0:-1,2);
      if(active)s.text(id+'q','?',x,cy,d-1,Math.min(20,d*.74),gold,650);
      if(grid[i][j])s.text(id+'v',grid[i][j],x,cy,d-1,Math.min(20,d*.74),ink);
    }
  }

  Stage.question=({demoId:id,recorded,title})=>
    (recorded?questions[id]:conceptQuestions[id]||questions[id.slice(0,-1)+'t'])||title;

  L.intro=s=>{
    const {algo:a,cx,w,height:H,small}=s;
    const id=a.demoId,title=Stage.question(a);
    const label=a.recorded?'示例预览':'问题预览';
    const font=small?17:22, pitch=font*1.36;
    let lines=s.lines(title,w-6,font,650);
    // 窄屏优先在语意停顿处换行，避免问号单独占据一行。
    if(lines.length===2){
      const splits=[];
      for(let i=1;i<title.length-1;i++){
        if(/[，。？、）]/.test(title[i]) || /[a-z0-9]/i.test(title[i-1]) && /[a-z0-9]/i.test(title[i]))continue;
        const pair=[title.slice(0,i).trim(),title.slice(i).trim()];
        if(pair.every(t=>s.lines(t,w-6,font,650).length===1))
          splits.push({pair,score:Math.abs(2*i-title.length)-(/[，？]/.test(title[i-1])?10:0)});
      }
      if(splits.length)lines=splits.sort((a,b)=>a.score-b.score)[0].pair;
    }
    const labelY=clamp(H*.075,20,38);
    s.text('intro-label',a.sample?label+'  ·  固定随机种子':label,cx,labelY,w,small?13:15,blue,550);
    lines.forEach((t,i)=>s.text('intro-title'+i,t,cx,labelY+pitch*(i+1)+4,w,font,ink,650));
    const top=labelY+pitch*(lines.length+.5)+12;
    const bottom=H*.93-54;
    const h=bottom-top,y=(top+bottom)/2;
    s.description=label+'，'+title;
    if(!a.recorded)return problem(s,top,h);
    const input=a.steps.slice(0,10).filter(st=>st.func==='main')
      .flatMap(st=>Object.entries(st.vars)).find(([,v])=>Array.isArray(v));
    if(id==='10-6t')return puzzle(s,input[1],y,h);
    if(id==='00-1t'||id==='00-2t'){
      const [n,...rest]=input[1];
      s.text('sum-example','1 + 2 + 3 + ⋯ + '+n+' = ?',cx,y-14,w-6,small?25:36,gold,700);
      s.text('sum-more','后续示例   n = '+rest.join('、'),cx,y+26,w,small?13:15,soft,500);
      return;
    }
    if(a.input){
      const [head,...edges]=a.input.trim().split('\n');
      const [n,m]=head.split(' ');
      const label=id==='12-3t'?n+' 人，'+m+' 门课':n+' 个顶点，'+m+' 条边';
      const cols=small && id==='12-2t'?2:Math.ceil(edges.length/2);
      const rows=Math.ceil(edges.length/cols);
      s.text('graph-size',label,cx,y-15*rows-9,w,20,blue);
      const names=edges.map(e=>{
        const [u,v,c]=e.split(' ');
        return u+' → '+v+(c?'（容量 '+c+'）':'');
      });
      names.forEach((t,i)=>s.text('edge'+i,t,s.pad+w*(i%cols+.5)/cols,y+Math.floor(i/cols)*30-(rows-2)*15,w/cols-2,small?13:17,ink));
      return;
    }
    if(!examples[id] && input){
      const [name,values]=input;
      const arr=name==='init'?values.slice(1):values;
      exampleArray(s,arr,y,h);
      if(id==='07-2t')s.row('letters',[...'abcdef'],y-44,{h:30,max:68,style:()=>[soft,-1]});
      return;
    }
    exampleText(s,examples[id]||a.title,y,h);
  };
})();
