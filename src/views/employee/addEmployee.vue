<template>
  <div class="addBrand-container">
    <div class="container">
      <el-form ref="ruleForm" :model="ruleForm" :rules="rules" label-width="180px">
        <el-form-item label="账号" prop="username">
          <el-input v-model="ruleForm.username" />
        </el-form-item>
        <el-form-item label="员工姓名" prop="name">
          <el-input v-model="ruleForm.name" />
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="ruleForm.phone" />
        </el-form-item>
        <el-form-item label="性别" prop="sex">
          <el-radio v-model="ruleForm.sex" label="1">
            男
          </el-radio>
          <el-radio v-model="ruleForm.sex" label="2">
            女
          </el-radio>
        </el-form-item>
        <el-form-item label="身份证号" prop="idNumber">
          <el-input v-model="ruleForm.idNumber" />
        </el-form-item>
        <div class="subBox">
          <el-button type="primary" @click="submitForm('ruleForm',false)">
            保存
          </el-button>
          <el-button v-if="optType === 'add'" type="primary" @click="submitForm('ruleForm',true)">
            保存并继续添加员工
          </el-button>
          <el-button @click="() => this.$router.push('/employee')">
            返回
          </el-button>
        </div>
      </el-form>
    </div>
  </div>
</template>

<script lang="ts">
import { addEmployee, queryEmployeeById, updateEmployee } from '@/api/employee';

export default {
  data() {
    return {
      optType: '',
      ruleForm: {
        username: '',
        name: '',
        phone: '',
        sex: '1',
        idNumber: ''
      },
      rules: {
        username: [
          { required: true, message: '请输入用户名', trigger: 'blur' }
        ],
        name: [
          { required: true, message: '请输入姓名', trigger: 'blur' }
        ],
        phone: [
          {
            required: true,
            trigger: 'blur',
            validator: (rule, value, callback) => {
              if (value === '' || !/^1[3-9]\d{9}$/.test(value)) {
                callback(new Error('请输入正确格式的手机号'));
              } else {
                callback();
              }
            }
          }
        ],
        idNumber: [
          {
            required: true,
            trigger: 'blur',
            validator: (rule, value, callback) => {
              if (value === '' || !/^[1-9]\d{5}(19|20)\d{2}((0[1-9])|(1[0-2]))((0[1-9])|([12]\d)|(3[01]))\d{3}[\dXx]$/.test(value)) {
                callback(new Error('请输入正确格式的身份证号码'));
              } else {
                callback();
              }
            }
           }
        ]
      }
    };
  },
  created() {
    this.optType = this.$route.query.id ? 'update' : 'add';
    if (this.optType === 'update') {
      queryEmployeeById(this.$route.query.id).then(res => {
        if (res.data.code === 1) {
          this.ruleForm = res.data.data;
        }
      })
    }
  },
  methods: {
    submitForm(formName, isContinue) {
      this.$refs[formName].validate((valid) => {
        if (valid) {
          if (this.optType === 'add') {
            addEmployee(this.ruleForm).then(res => {
              if (res.data.code === 1) {
                this.$message.success('添加成功');
                if (isContinue) {
                  this.ruleForm = {
                    username: '',
                    name: '',
                    phone: '',
                    sex: '1',
                    idNumber: ''
                  };
                } else {
                  this.$router.push('/employee');
                }
              } else {
                this.$message.error(res.data.msg);
              }
            })
          } else {
            updateEmployee(this.ruleForm).then(res => {
              if (res.data.code === 1) {
                this.$message.success('修改成功');
                this.$router.push('/employee');
              } else {
                this.$message.error(res.data.msg);
              }
            })
          }
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.addBrand {
  &-container {
    margin: 30px;
    margin-top: 30px;
    .HeadLable {
      background-color: transparent;
      margin-bottom: 0px;
      padding-left: 0px;
    }
    .container {
      position: relative;
      z-index: 1;
      background: #fff;
      padding: 30px;
      border-radius: 4px;
      // min-height: 500px;
      .subBox {
        padding-top: 30px;
        text-align: center;
        border-top: solid 1px $gray-5;
      }
    }
    .idNumber {
      margin-bottom: 39px;
    }

    .el-form-item {
      margin-bottom: 29px;
    }
    .el-input {
      width: 293px;
    }
  }
}
</style>
