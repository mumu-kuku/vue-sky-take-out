import { VuexModule, Module, Action, Mutation, getModule } from 'vuex-module-decorators'
import { login,userLogout } from '@/api/employee'
import { getToken, setToken, removeToken,getStoreId, setStoreId, removeStoreId, setUserInfo, getUserInfo, removeUserInfo } from '@/utils/cookies'
import store from '@/store'
import Cookies from 'js-cookie'
import { Message } from 'element-ui'

export interface IUserState {
  token: string
  name: string
  avatar: string
  storeId: string
  introduction: string
  userInfo: any
  roles: string[]
  username: string
  id: number // 确保类型是数字
}

@Module({ dynamic: true, store, name: 'user' })
class User extends VuexModule implements IUserState {
  // 修复1：初始化 id 时，增加空值判断，避免 NaN 问题
  public token = getToken() || ''
  public name = ''
  public avatar = ''
  public storeId: string = getStoreId() || ''
  public introduction = ''
  public userInfo = {}
  public roles: string[] = []
  public username = Cookies.get('username') || ''
  // 修复：先判断 Cookies.get('id') 是否存在，再转数字，否则设为 0
  public id = Cookies.get('id') ? Number(Cookies.get('id')) : 0

  @Mutation
  private SET_TOKEN(token: string) {
    this.token = token
  }

  @Mutation
  private SET_NAME(name: string) {
    this.name = name
  }

  @Mutation
  private SET_USERINFO(userInfo: any) {
    this.userInfo = { ...userInfo }
  }

  @Mutation
  private SET_AVATAR(avatar: string) {
    this.avatar = avatar
  }

  @Mutation
  private SET_INTRODUCTION(introduction: string) {
    this.introduction = introduction
  }

  @Mutation
  private SET_ROLES(roles: string[]) {
    this.roles = roles
  }

  @Mutation
  private SET_STOREID(storeId: string) {
    this.storeId = storeId
  }
  @Mutation
  private SET_USERNAME(name: string) {
    this.username = name
  }

  // 修复2：SET_ID 增加类型校验，确保赋值为数字
  @Mutation
  private SET_ID(id: number | string) {
    // 强制转数字，空值设为 0
    this.id = id ? Number(id) : 0
  }

  @Action
  public async Login(userInfo: { username: string, password: string }) {
    let { username, password } = userInfo
    username = username.trim()
    const { data } = await login({ username, password })
    console.log('Login返回的data：', data) // 确认 data.data.id 存在且为数字
    if (String(data.code) === '1') {
      const userId = data.data.id || 0 // 兜底：避免 id 为 undefined
      // 设置vuex中属性的值
      this.SET_USERNAME(username)
      this.SET_TOKEN(data.data.token)
      this.SET_USERINFO(data.data)
      this.SET_ID(userId) // 传入兜底后的 id

      // 修复3：Cookies 存储 id 时，确保是字符串类型（避免存储 undefined）
      Cookies.set('username', username)
      Cookies.set('user_info', JSON.stringify(data.data)) // 修复：对象要转JSON存储，否则取的时候是 [object Object]
      Cookies.set("token", data.data.token || '')
      Cookies.set("id", String(userId)) // 强制转字符串存储

      return data
    } else {
      Message.error(data.msg) // 修复：return Message.error 无意义，直接调用即可
      return Promise.reject(data.msg) // 抛出错误，方便页面捕获
    }
  }
  @Action
  public ResetToken () {
    removeToken()
    this.SET_TOKEN('')
    this.SET_ROLES([])
  }

  @Action
  public async changeStore(data: any) {
    this.SET_STOREID = data.data
    this.SET_TOKEN(data.authorization)
    setStoreId(data.data)
    setToken(data.authorization)
  }

  @Action
  public async GetUserInfo () {
    if (this.token === '') {
      throw Error('GetUserInfo: token is undefined!')
    }

    const data = JSON.parse(<string>getUserInfo()) //  { roles: ['admin'], name: 'zhangsan', avatar: '/login', introduction: '' }
    if (!data) {
      throw Error('Verification failed, please Login again.')
    }

    const { roles, name, avatar, introduction, applicant, storeManagerName, storeId='' } = data // data.user
    // roles must be a non-empty array
    if (!roles || roles.length <= 0) {
      throw Error('GetUserInfo: roles must be a non-null array!')
    }

    this.SET_ROLES(roles)
    this.SET_USERINFO(data)
    this.SET_NAME(name || applicant || storeManagerName)
    this.SET_AVATAR(avatar)
    this.SET_INTRODUCTION(introduction)
  }

  @Action
  public async LogOut () {
    const { data } = await userLogout({})
    removeToken()
    this.SET_TOKEN('')
    this.SET_ROLES([])
    Cookies.remove('username')
    Cookies.remove('user_info')
    Cookies.remove('id')
    removeUserInfo()
  }
}

export const UserModule = getModule(User)
