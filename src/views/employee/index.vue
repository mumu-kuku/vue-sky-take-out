<template>
  <div class="dashboard-container">
    <div class="container">
      <div class="tableBar">
        <label style="margin-right: 5px;">员工姓名</label>
        <el-input v-model="name" style="width: 20%;" placeholder="请输入员工姓名" />
        <el-button type="primary" style="margin-left: 25px;" @click="pageQuery()">
          搜索
        </el-button>
        <el-button type="primary" style="float: right;" @click="handleAddEmployee()">
          +添加员工
        </el-button>
      </div>
      <el-table :data="records" stripe style="width: 100%">
        <el-table-column prop="name" label="员工姓名" width="170" />
        <el-table-column prop="username" label="账号" width="170" />
        <el-table-column prop="phone" label="手机号" width="170" />
        <el-table-column prop="status" label="账号状态" width="170">
          <template v-slot="scope">
            {{ scope.row.status === 0 ? "禁用" : "启用" }}
          </template>
        </el-table-column>
        <el-table-column prop="updateTime" label="最后操作时间" width="170" />
        <el-table-column label="操作" width="220" align="center">
          <template v-slot="scope">
            <el-button type="text" @click="handleEditEmployee(scope.row)">
              修改
            </el-button>
            <el-button type="text" @click="handleStartOrStop(scope.row)">
              {{ scope.row.status === 1 ? "禁用" : "启用" }}
            </el-button>
            <el-button type="text" @click="handleDeleteEmployee(scope.row)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      <div class="block" style="margin-top: 20px; text-align: center;">
        <el-pagination :current-page="page" :page-sizes="[5, 10, 20, 50]"
                       :page-size="pageSize" layout="total, sizes, prev, pager, next, jumper"
                       :total="total" @size-change="handleSizeChange"
                       @current-change="handleCurrentChange"
        />
      </div>
    </div>
  </div>
</template>
<script lang="ts">
import { getEmployeeList, startOrStop, deleteEmployee } from '@/api/employee';

export default {
  data() {
    return {
      name: '', // 姓名
      records: [], // 后端响应的数据列表
      total: 1, // 后端响应的数据总数
      page: 1, // 当前页数
      pageSize: 5 // 当前页显示数
    }
  },
  created() {
    this.pageQuery();
  },
  methods: {
    pageQuery() { // 分页查询
      getEmployeeList({ name : this.name, page : this.page, pageSize : this.pageSize }).then(res => {
        // console.log(res);
        const data = res.data;
        if (data.code === 1) {
          this.total = data.data.total;
          this.records = data.data.records;
        }
      }).catch(e => {
          this.$message.error('请求出错：' + e.message);
      })
    },
    handleAddEmployee() { // 新增员工功能
      this.$router.push('/employee/add'); // 跳转到新增修改组件
    },
    handleSizeChange(pageSize) { // 当前页显示数修改时重新分页查询
      this.pageSize = pageSize;
      this.pageQuery();
    },
    handleCurrentChange(page) { // 当前页数修改时重新分页查询
      this.page = page;
      this.pageQuery();
    },
    handleStartOrStop(row) { // 启用禁用功能
      // alert(`handleStartOrStopc触发了 status:${row.status}`);
      if (row.username === 'admin') {
        this.$message.error('admin是系统管理员账号,不能修改管理员账号状态');
        return;
      }

      this.$confirm('是否确认要修改该员工账号状态', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        const p = {
          id: row.id,
          status: !row.status ? 1 : 0
        };
        const res = await startOrStop(p);
        if (res.data.code === 1) {
          this.$message.success('成功修改员工的账号状态');
        }
        this.pageQuery();
      });
    },
    handleEditEmployee(row) { // 修改员工信息功能
      if (row.username === 'admin') {
        this.$message.error('admin是系统管理员账号,不能修改管理员账号');
        return;
      }
      this.$router.push({ // 跳转到新增修改组件
        path: '/employee/add',
        query: {
          id: row.id // 将id作为queryString传入新增修改组件，用于区分新增修改
        }
      });
    },
    handleDeleteEmployee(row) { // 删除员工功能
      if (row.username === 'admin') {
        this.$message.error('admin是系统管理员账号,不能删除管理员账号');
        return;
      }
      this.$confirm('是否确认要永久删除该员工账号', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        const res = await deleteEmployee(row.id);
        if (res.data.code === 1) {
          this.$message.success('成功删除该员工账号');
        }
        this.pageQuery();
      });
    }
  }
}
</script>

<style lang="scss" scoped>
.disabled-text {
  color: #bac0cd !important;
}
</style>
