"use client"

import { useEffect, useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

// 天干数组
const HEAVENLY_STEMS = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"]

const STEM_PROPERTIES = {
  甲: { yinYang: "阳", element: "木", color: "text-wood" },
  乙: { yinYang: "阴", element: "木", color: "text-wood" },
  丙: { yinYang: "阳", element: "火", color: "text-fire" },
  丁: { yinYang: "阴", element: "火", color: "text-fire" },
  戊: { yinYang: "阳", element: "土", color: "text-earth" },
  己: { yinYang: "阴", element: "土", color: "text-earth" },
  庚: { yinYang: "阳", element: "金", color: "text-metal" },
  辛: { yinYang: "阴", element: "金", color: "text-metal" },
  壬: { yinYang: "阳", element: "水", color: "text-water" },
  癸: { yinYang: "阴", element: "水", color: "text-water" },
}

const BRANCH_PROPERTIES: Record<string, { element: string; color: string }> = {
  子: { element: "水", color: "text-water" },
  丑: { element: "土", color: "text-earth" },
  寅: { element: "木", color: "text-wood" },
  卯: { element: "木", color: "text-wood" },
  辰: { element: "土", color: "text-earth" },
  巳: { element: "火", color: "text-fire" },
  午: { element: "火", color: "text-fire" },
  未: { element: "土", color: "text-earth" },
  申: { element: "金", color: "text-metal" },
  酉: { element: "金", color: "text-metal" },
  戌: { element: "土", color: "text-earth" },
  亥: { element: "水", color: "text-water" },
}

const LONGEVITY_BRANCHES: Record<string, string> = {
  甲: "亥",
  乙: "午",
  丙: "寅",
  丁: "酉",
  戊: "寅",
  己: "酉",
  庚: "巳",
  辛: "子",
  壬: "申",
  癸: "卯",
}

// 时辰数组（24小时制对应的时辰）
const TIME_PERIODS = [
  { name: "子时", start: 23, end: 1 },
  { name: "丑时", start: 1, end: 3 },
  { name: "寅时", start: 3, end: 5 },
  { name: "卯时", start: 5, end: 7 },
  { name: "辰时", start: 7, end: 9 },
  { name: "巳时", start: 9, end: 11 },
  { name: "午时", start: 11, end: 13 },
  { name: "未时", start: 13, end: 15 },
  { name: "申时", start: 15, end: 17 },
  { name: "酉时", start: 17, end: 19 },
  { name: "戌时", start: 19, end: 21 },
  { name: "亥时", start: 21, end: 23 },
]

// 根据小时获取时辰
function getTimePeriod(hour: number): string {
  for (const period of TIME_PERIODS) {
    if (period.start < period.end) {
      if (hour >= period.start && hour < period.end) {
        return period.name
      }
    } else {
      // 处理跨越午夜的情况（子时）
      if (hour >= period.start || hour < period.end) {
        return period.name
      }
    }
  }
  return "子时"
}

// 根据分钟个位数获取天干
function getHeavenlyStem(minute: number): string {
  const lastDigit = minute % 10
  if (lastDigit === 0) {
    return HEAVENLY_STEMS[9] // 0对应癸
  }
  return HEAVENLY_STEMS[lastDigit - 1] // 1-9对应甲-壬
}

function getLongevityBranch(stem: string): string {
  return LONGEVITY_BRANCHES[stem] || ""
}

const TWELVE_STAGES = ["长生", "沐浴", "冠带", "临官", "帝旺", "衰", "病", "死", "墓", "绝", "胎", "养"]

const STAGE_MEANINGS: Record<string, string> = {
  长生: "新生、生长、开始、源头、希望、发展、创造、活力、吉祥。",
  沐浴: "败地、桃花、是非、波折、动荡、更新、净化、不稳定、情绪化。",
  冠带: "喜庆、包装、名誉、晋升、崭露头角、有为、自信、积极。",
  临官: "建禄、功名、事业、官运、财禄、独立、权威、稳健、发达。",
  帝旺: "顶峰、旺盛、辉煌、成功、力量、自信、物极必反、盛极而衰。",
  衰: "衰退、退守、无力、保守、谨慎、精力减退、缺乏斗志、审时度势。",
  病: "疾病、虚弱、困扰、萎靡、依赖、休养、反思、关注健康。",
  死: "死寂、终结、停滞、了结、无生气、沉淀、反思、重新评估。",
  墓: "入库、收藏、隐藏、约束、包容、积累、储蓄、沉稳、规划。",
  绝: "绝境、断绝、消失、无助、转变、新生、绝处逢生、彻底改变。",
  胎: "孕育、初始、计划、酝酿、希望、萌芽、可能性、新的起点。",
  养: "培养、成长、调养、平顺、安逸、等待、积累、储备、学习。",
}

const STAGE_CHANGES: Record<string, number> = {
  长生: 5,
  沐浴: -3,
  冠带: 6,
  临官: 8,
  帝旺: 10,
  衰: -2,
  病: -4,
  死: -6,
  墓: 1,
  绝: -8,
  胎: 3,
  养: 4,
}

const STAGE_PROPERTIES: Record<string, { color: string }> = {
  长生: { color: "text-green-600" }, // 生机
  沐浴: { color: "text-pink-500" }, // 桃花
  冠带: { color: "text-red-500" }, // 喜庆
  临官: { color: "text-emerald-600" }, // 功名
  帝旺: { color: "text-red-700" }, // 顶峰
  衰: { color: "text-gray-500" }, // 衰退
  病: { color: "text-purple-500" }, // 疾病
  死: { color: "text-gray-800" }, // 死寂
  墓: { color: "text-stone-600" }, // 入库
  绝: { color: "text-slate-700" }, // 绝境
  胎: { color: "text-sky-500" }, // 希望
  养: { color: "text-lime-600" }, // 平顺
}

const EARTHLY_BRANCHES = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"]

function calculateLifeStage(
  stem: string,
  currentBranch: string,
): {
  stage: string
  path: Array<{ branch: string; stage: string; isCurrent: boolean }>
} {
  const longevityBranch = LONGEVITY_BRANCHES[stem]
  const stemProps = STEM_PROPERTIES[stem as keyof typeof STEM_PROPERTIES]
  const isYang = stemProps.yinYang === "阳"

  const startIndex = EARTHLY_BRANCHES.indexOf(longevityBranch)
  const currentIndex = EARTHLY_BRANCHES.indexOf(currentBranch)

  let steps = 0
  const path: Array<{ branch: string; stage: string; isCurrent: boolean }> = []

  if (isYang) {
    // 阳干顺行
    steps = (currentIndex - startIndex + 12) % 12
    for (let i = 0; i <= steps; i++) {
      const branchIndex = (startIndex + i) % 12
      const branch = EARTHLY_BRANCHES[branchIndex]
      const stage = TWELVE_STAGES[i % 12]
      path.push({
        branch,
        stage,
        isCurrent: branch === currentBranch,
      })
    }
  } else {
    // 阴干逆行
    steps = (startIndex - currentIndex + 12) % 12
    for (let i = 0; i <= steps; i++) {
      const branchIndex = (startIndex - i + 12) % 12
      const branch = EARTHLY_BRANCHES[branchIndex]
      const stage = TWELVE_STAGES[i % 12]
      path.push({
        branch,
        stage,
        isCurrent: branch === currentBranch,
      })
    }
  }

  const currentStage = TWELVE_STAGES[steps % 12]

  return { stage: currentStage, path }
}

export default function ChineseTimePage() {
  const [currentTime, setCurrentTime] = useState<Date>(new Date())


  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  const hours = currentTime.getHours()
  const minutes = currentTime.getMinutes()
  const seconds = currentTime.getSeconds()
  const timeString = `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`
  const timePeriod = getTimePeriod(hours)
  const heavenlyStem = getHeavenlyStem(minutes)

  const timePeriodBranch = timePeriod[0] // 获取地支字符（如"子"）
  const branchProps = BRANCH_PROPERTIES[timePeriodBranch]
  const stemProps = STEM_PROPERTIES[heavenlyStem as keyof typeof STEM_PROPERTIES]

  const longevityBranch = getLongevityBranch(heavenlyStem)
  const longevityBranchProps = BRANCH_PROPERTIES[longevityBranch]

  const { stage: lifeStage, path: lifePath } = calculateLifeStage(heavenlyStem, timePeriodBranch)

  const getChartData = () => {
    const data = []
    let accumulatedValue = 0

    // 首先计算出当前分钟的初始能量值
    const now = new Date()
    const startOfHour = new Date(now)
    startOfHour.setMinutes(0, 0, 0)

    for (let i = 0; i < now.getMinutes(); i++) {
      const date = new Date(startOfHour.getTime() + i * 60000)
      const minute = date.getMinutes()
      const heavenlyStem = getHeavenlyStem(minute)
      const timePeriodBranch = getTimePeriod(date.getHours())[0]
      const { stage } = calculateLifeStage(heavenlyStem, timePeriodBranch)
      accumulatedValue += STAGE_CHANGES[stage]
    }

    // 从当前分钟开始，计算未来10分钟的数据
    for (let i = 0; i < 10; i++) {
      const date = new Date(now.getTime() + i * 60000)
      const hour = date.getHours()
      const minute = date.getMinutes()

      const timePeriod = getTimePeriod(hour)
      const heavenlyStem = getHeavenlyStem(minute)
      const timePeriodBranch = timePeriod[0]
      const { stage } = calculateLifeStage(heavenlyStem, timePeriodBranch)
      
      if (i > 0) {
        accumulatedValue += STAGE_CHANGES[stage]
      }

      data.push({
        time: `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`,
        value: accumulatedValue,
        stage: stage,
        change: STAGE_CHANGES[stage],
      })
    }
    return data
  }

  const chartData = getChartData()

  return (
    <main className="min-h-screen flex items-center justify-center p-3 bg-white">
      <Card className="w-full max-w-md p-4 bg-white border-gray-200 shadow-lg">
        <div className="flex flex-col items-center justify-center gap-4">
          <div className="text-center">
            <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">长生诀</h1>
          </div>
          {/* 当前时间 */}
          <div className="text-center">
            <h1 className="text-6xl md:text-7xl font-mono font-semibold tracking-tight text-gray-800">{timeString}</h1>
          </div>          {/* 时辰、分干和十二长生 */}
          <div className="w-full grid grid-cols-3 gap-3">
            {/* 时辰 */}
            <div className="text-center">
              <p className="text-sm font-medium text-gray-500 mb-1">时辰</p>
              <h2 className={`text-4xl font-serif font-bold ${branchProps.color}`}>{timePeriod}</h2>
              <p className="text-xs font-medium text-gray-500 mt-0.5">{branchProps.element}</p>
            </div>

            {/* 分干 */}
            <div className="text-center">
              <p className="text-sm font-medium text-gray-500 mb-1">分干</p>
              <h3 className={`text-4xl font-serif font-bold ${stemProps.color}`}>{heavenlyStem}</h3>
              <p className="text-xs font-medium text-gray-500 mt-0.5">
                {stemProps.yinYang}干·{stemProps.element}
              </p>
            </div>

            {/* 十二长生 */}
            <div className="text-center">
              <p className="text-sm font-medium text-gray-500 mb-1">长生</p>
              <h3 className="text-4xl font-serif font-bold text-indigo-600">{lifeStage}</h3>
              <p className="text-xs font-medium text-gray-500 mt-0.5">{stemProps.yinYang === "阳" ? "顺行" : "逆行"}</p>
            </div>
          </div>

          {/* 运行路径 */}
          <div className="w-full">
            <p className="text-lg font-semibold text-gray-600 mb-3 text-center">运行路径</p>
            <div className="grid grid-cols-4 gap-1.5">
              {lifePath.map((item, index) => {
                const itemBranchProps = BRANCH_PROPERTIES[item.branch]
                return (
                  <div
                    key={index}
                    className={`flex flex-col items-center gap-0.5 px-2 py-1.5 rounded transition-all ${
                      item.isCurrent ? "bg-indigo-100 ring-1 ring-indigo-300" : "bg-gray-50"
                    }`}
                  >
                    <span className={`text-lg font-serif font-semibold ${itemBranchProps.color}`}>{item.branch}</span>
                    <span className="text-xs font-medium text-gray-500 leading-tight">{item.stage}</span>
                  </div>
                )
              })}
            </div>
          </div>
          {/* 分隔线 */}
          <div className="w-full h-px bg-gray-200" />
          {/* 当前长生含义 */}
          <div className="w-full text-center p-4 bg-gray-50 rounded-lg">
            <p className="text-sm font-medium text-gray-500 mb-1">当前状态解读</p>
            <p className="text-base text-gray-700 leading-relaxed">{STAGE_MEANINGS[lifeStage]}</p>
          </div>
          {/* 分隔线 */}
          <div className="w-full h-px bg-gray-200" />
          {/* 能量趋势图 */}
          <div className="w-full">
            <div className="text-center mb-3">
              <p className="text-lg font-semibold text-gray-600">未来10分钟能量趋势</p>
            </div>
            <div className="h-60 w-full">
              <ResponsiveContainer>
                <LineChart
                  data={chartData}
                  margin={{
                    top: 5,
                    right: 20,
                    left: -10,
                    bottom: 5,
                  }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                  <XAxis
                    dataKey="time"
                    tick={{ fontSize: 12 }}
                    tickFormatter={(time) => (time.endsWith("00") || time.endsWith("30") ? time : "")}
                    interval={9}
                    axisLine={{ stroke: "#a0a0a0" }}
                    tickLine={{ stroke: "#a0a0a0" }}
                  />
                  <YAxis
                    tick={{ fontSize: 12 }}
                    axisLine={{ stroke: "#a0a0a0" }}
                    tickLine={{ stroke: "#a0a0a0" }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "rgba(255, 255, 255, 0.8)",
                      border: "1px solid #ccc",
                      borderRadius: "8px",
                      fontSize: "14px",
                    }}
                    labelStyle={{ fontWeight: "bold", color: "#333" }}
                    formatter={(value, name, props) => [
                      `${props.payload.stage} (${props.payload.change > 0 ? '+' : ''}${props.payload.change}) = ${value}`,
                      "能量值"
                    ]}
                  />
                  <Line type="monotone" dataKey="value" stroke="#4f46e5" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </Card>
    </main>
  )
}
