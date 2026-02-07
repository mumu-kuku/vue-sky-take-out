import request from '@/utils/request'
/**
 *
 * 员工管理
 *
 **/
// 登录
export const login = (data: any) =>
  request({
    'url': '/employee/login',
    'method': 'post',
    data: data
  })

// 退出
export const userLogout = (params: any) =>
 request({
   'url': `/employee/logout`,
   'method': 'post',
   params
 })

// 分页查询
 export const getEmployeeList = (params: any) =>
 request({
   'url': `/employee/page`,
   'method': 'get',
   params
 })

// 启用禁用员工
export const startOrStop = (params: any) =>
  request({
    'url': `/employee/status/${params.status}`,
    'method': 'post',
    'params': {
      id: params.id
    }
  })

// 启用禁用员工
export const addEmployee = (data: any) =>
  request({
    'url': `/employee`,
    'method': 'post',
    data
  })
