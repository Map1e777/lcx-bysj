import * as echarts from 'echarts'
import chongqingJson from '../assets/chongqing.json'

let registered = false

export function registerChongqingMap() {
  if (registered) return
  echarts.registerMap('chongqing', chongqingJson)
  registered = true
}
