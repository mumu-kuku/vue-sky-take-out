<template>
  <el-dialog
    title="修改密码"
    :visible.sync="dialogFormVisible"
    width="568px"
    class="pwdCon"
    @close="handlePwdClose()"
  >
    <el-form ref="form" :model="form" label-width="85px" :rules="rules">
      <el-form-item label="原始密码：" prop="oldPassword">
        <el-input
          v-model="form.oldPassword"
          type="password"
          placeholder="请输入"
        />
      </el-form-item>
      <el-form-item label="新密码：" prop="newPassword">
        <el-input
          v-model="form.newPassword"
          type="password"
          placeholder="6 - 20位密码，数字或字母，区分大小写"
        />
      </el-form-item>
      <el-form-item label="确认密码：" prop="affirmPassword">
        <el-input
          v-model="form.affirmPassword"
          type="password"
          placeholder="请输入"
        />
      </el-form-item>
    </el-form>
    <div slot="footer" class="dialog-footer">
      <el-button @click="handlePwdClose()">
        取 消
      </el-button>
      <el-button type="primary" @click="handleSave()">
        保 存
      </el-button>
    </div>
  </el-dialog>
</template>
<script lang="ts">
import { Component, Vue, Prop } from 'vue-property-decorator'
import { Form as ElForm, Input, Message } from 'element-ui'
import { editPassword } from '@/api/users'
// 修复1：导入 UserModule（关键！）
import { UserModule } from '@/store/modules/user' // 替换为你的 User 模块路径

@Component({
  name: 'Password',
})
export default class extends Vue {
  @Prop() private dialogFormVisible!: boolean // 修复：类型更精准
  // 修复2：类型补全，避免 any 泛滥
  private validatePwd = (rule: { field: string }, value: string, callback: Function) => {
    const reg = /^[0-9A-Za-z]{6,20}$/
    if (!value) {
      callback(new Error('请输入密码'))
    } else if (!reg.test(value)) {
      callback(new Error('6 - 20位密码，数字或字母，区分大小写'))
    } else {
      callback()
    }
  }
  // 修复3：补全参数类型
  private validatePass2 = (rule: { field: string }, value: string, callback: Function) => {
    if (!value) {
      callback(new Error('请再次输入密码'))
    } else if (value !== this.form.newPassword) {
      callback(new Error('密码不一致，请重新输入密码'))
    } else {
      callback()
    }
  }
  // 修复4：rules 类型补全
  private rules = {
    oldPassword: [{ validator: this.validatePwd, trigger: 'blur' }],
    newPassword: [{ validator: this.validatePwd, trigger: 'blur' }],
    affirmPassword: [{ validator: this.validatePass2, trigger: 'blur' }],
  }
  // 修复5：form 初始化，避免空对象导致的属性未定义
  private form = {
    oldPassword: '',
    newPassword: '',
    affirmPassword: ''
  }
  private affirmPassword = ''

  // 核心修复：handleSave 中正确获取 id
  async handleSave() { // 修复：改为 async 函数，避免嵌套 await
    try {
      const formRef = this.$refs.form as ElForm
      // 修复：用 Promise 封装 validate，避免回调嵌套
      const valid = await new Promise<boolean>((resolve) => {
        formRef.validate((valid) => resolve(valid))
      })

      if (valid) {
        // 修复2：通过 UserModule 取 id（规范且可靠）
        const userId = UserModule.id
        if (!userId) {
          Message.error('用户ID不存在，请重新登录')
          return
        }
        const params = { // 修复：变量名拼写错误 parnt → params
          oldPassword: this.form.oldPassword,
          newPassword: this.form.newPassword,
          empId: userId // 使用规范取值的 id
        }
        // 修复3：捕获接口异常，避免页面无提示
        const res = await editPassword(params)
        if (res.data.code === 1) { // 假设接口返回 code=1 表示成功
          Message.success('密码修改成功')
          this.$emit('handleclose')
          formRef.resetFields()
        } else {
          Message.error(res.data.msg || '密码修改失败')
        }
      }
    } catch (err) {
      console.error('修改密码失败：', err)
      Message.error('修改密码失败，请重试')
    }
  }

  handlePwdClose() {
    const formRef = this.$refs.form as ElForm
    formRef.resetFields()
    this.$emit('handleclose')
  }
}
</script>
<style lang="scss">
.navbar {
  .pwdCon {
    .el-dialog__body {
      padding-top: 60px;
      padding: 60px 100px 0;
    }
    .el-input__inner {
      padding: 0 12px;
    }
    .el-form-item {
      margin-bottom: 26px;
    }
    .el-form-item__label {
      text-align: left;
    }
    .el-dialog__footer {
      padding-top: 14px;
    }
  }
}
</style>
