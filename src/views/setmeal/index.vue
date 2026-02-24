<template>
  <div class="dashboard-container">
    <div class="container">
      <div class="tableBar">
        <label style="margin-right: 10px;">套餐名称:</label>
        <el-input v-model="name" style="width: 14%;" placeholder="请填写套餐名称" />

        <label style="margin-right: 10px; margin-left: 20px;">套餐分类:</label>
        <el-select v-model="categoryId" style="width: 14%" clearable placeholder="请选择">
          <el-option v-for="item in categoryArr"
                     :key="item.id"
                     :label="item.name"
                     :value="item.id"
          />
        </el-select>
        <label style="margin-right: 10px; margin-left: 20px;">售卖状态:</label>
        <el-select v-model="status" style="width: 14%" clearable placeholder="请选择">
          <el-option v-for="item in statusArr"
                     :key="item.value"
                     :label="item.label"
                     :value="item.value"
          />
        </el-select>
        <el-button class="normal-btn continue" style="margin-left: 25px;" @click="pageQuery()">
          查询
        </el-button>
        <div style="float: right;">
          <span class="delBut non" @click="handleDelSetmeal('B')">
            批量删除
          </span>
          <el-button type="primary" style="margin-left: 15px;" @click="() => $router.push('/setmeal/add')">
            +添加套餐
          </el-button>
        </div>
      </div>
      <el-table :data="records" stripe style="width: 100%" class="tableBox" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="25" />
        <el-table-column prop="name" label="套餐名称" width="170" />
        <el-table-column prop="image" label="套餐图片">
          <template slot-scope="{ row }">
            <el-image style="width: 80px; height: 40px; border: none; cursor: pointer" :src="row.image">
              <div slot="error" class="image-slot">
                <img src="./../../assets/noImg.png" style="width: auto; height: 40px; border: none">
              </div>
            </el-image>
          </template>
        </el-table-column>
        <el-table-column label="套餐价">
          <template slot-scope="scope">
            <span style="margin-right: 10px">￥{{ (scope.row.price).toFixed(2) * 100 / 100 }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="售卖状态" width="170">
          <template v-slot="scope">
            {{ scope.row.status === 1 ? "启售" : "停售" }}
          </template>
        </el-table-column>
        <el-table-column prop="updateTime" label="最后操作时间" width="170" />
        <el-table-column label="操作" width="220" align="center">
          <template v-slot="scope">
            <el-button type="text" @click="handleEditSetmeal(scope.row)">
              修改
            </el-button>
            <el-button type="text" @click="handleStartOrStop(scope.row)">
              {{ scope.row.status === 0 ? "启售" : "停售" }}
            </el-button>
            <el-button type="text" @click="handleDelSetmeal('S', scope.row.id)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      <div class="block" style="margin-top: 20px; text-align: center;">
        <el-pagination :current-page="page" :page-sizes="[5, 10, 20, 50]" :page-size="pageSize"
                       layout="total, sizes, prev, pager, next, jumper" :total="total" @size-change="handleSizeChange"
                       @current-change="handleCurrentChange"
        />
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { addSetmeal, getSetmealPage, enableOrDisableSetmeal, deleteSetmeal } from '@/api/setMeal';
import { getCategoryByType } from '@/api/category';
export default {
  data() {
    return {
      name: '',
      categoryId: '',
      status: '',
      categoryArr: [],
      page: 1,
      pageSize: 10,
      records: [],
      total: 1,
      statusArr: [
        {
          value: 0,
          label: '停售'
        },
        {
          value: 1,
          label: '启售'
        }
      ],
      multipleSelection: []
    }
  },
  created() {
    this.queryList()
    this.pageQuery()
  },
  methods: {
    async pageQuery() {
      const p = {
        categoryId: this.categoryId,
        name: this.name,
        page: this.page,
        pageSize: this.pageSize,
        status: this.status
      }
      const { data } = await getSetmealPage(p)
      if (data.code === 1) {
        this.records = data.data.records
        this.total = data.data.total
      }
    },
    async handleDelSetmeal(type: string, id: string) {
      this.$confirm('是否确认删除套餐?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        let p = ''
        // console.log(p)
        if (type === 'B') {
          const arr = []
          console.log(this.multipleSelection)
          this.multipleSelection.forEach(element => {
            arr.push(element.id)
          });
          p = arr.join(',')
        } else {
          p = id
        }
        const res = await deleteSetmeal(p)
        if (res.data.code === 1) {
          this.pageQuery()
          this.$messag({ type: 'success', message: '删除成功!' })
        } else {
          this.$message.error(res.data.msg)
        }
      })
    },
    async queryList() {
      const p = { type: 2}
      const res = await getCategoryByType(p)
      // console.log(res)
      if (res.data.code == 1) {
        this.categoryArr = res.data.data
      }
    },
    handleSizeChange(pageSize) {
      this.pageSize = pageSize
      this.pageQuery()
    },
    handleCurrentChange(page) {
      this.page = page
      this.pageQuery()
    },
    handleStartOrStop(row) {
      this.$confirm('是否确认修改套餐状态?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        const p = {
          id: row.id,
          status: !row.status ? 1 : 0
        }
        const res = await enableOrDisableSetmeal(p)
        // console.log(res)
        // console.log(res.data)
        if (res.data.code === 1) {
          this.$message({
            type: 'success',
            message: '修改成功!'
          })
          this.pageQuery()
        }
      })
    },
    handleSelectionChange(val) {
      // console.log(val)
      this.multipleSelection = val
    }
  }
}
</script>
<style lang="scss">
.el-table-column--selection .cell {
  padding-left: 10px;
}
</style>
<style lang="scss" scoped>
.dashboard {
  &-container {
    margin: 30px;

    .container {
      background: #fff;
      position: relative;
      z-index: 1;
      padding: 30px 28px;
      border-radius: 4px;

      .tableBar {
        margin-bottom: 20px;
        .tableLab {
          float: right;
          span {
            cursor: pointer;
            display: inline-block;
            font-size: 14px;
            padding: 0 20px;
            color: $gray-2;
          }
        }
      }

      .tableBox {
        width: 100%;
        border: 1px solid $gray-5;
        border-bottom: 0;
      }

      .pageList {
        text-align: center;
        margin-top: 30px;
      }
      //查询黑色按钮样式
      .normal-btn {
        background: #333333;
        color: white;
        margin-left: 20px;
      }
    }
  }
}
</style>
