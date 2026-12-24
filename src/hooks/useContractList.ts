import type { PageInfo } from 'tdesign-vue-next';
import { MessagePlugin } from 'tdesign-vue-next';
import { computed, onMounted, ref } from 'vue';

import { getList } from '@/api/list';
import type { ListModel } from '@/api/model/listModel';
import { t } from '@/locales';

export function useContractList(onDeleted?: (key: ListModel['index']) => void) {
  const rowKey = 'index';
  const data = ref<ListModel[]>([]);
  const dataLoading = ref(false);
  const current = ref(1);
  const pageSize = ref(20);
  const pagination = computed(() => ({
    current: current.value,
    pageSize: pageSize.value,
    total: data.value.length,
  }));

  onMounted(async () => {
    dataLoading.value = true;
    try {
      const { list } = await getList();
      data.value = list;
    } catch (e) {
      console.log(e);
    } finally {
      dataLoading.value = false;
    }
  });

  const onPageChange = (page: PageInfo) => {
    current.value = page.current;
    pageSize.value = page.pageSize;
  };

  // rowIndex 是当前页的下标，确认和删除都按行键定位。
  const deleteKey = ref<ListModel['index']>();
  const deleteIndex = computed(() =>
    deleteKey.value === undefined ? -1 : data.value.findIndex((row) => row[rowKey] === deleteKey.value),
  );
  const confirmVisible = computed(() => deleteIndex.value !== -1);
  const confirmBody = computed(() => {
    const row = data.value[deleteIndex.value];
    return row ? t('pages.listBase.deleteTip', { name: row.name }) : '';
  });

  const handleClickDelete = (key: ListModel['index']) => {
    deleteKey.value = key;
  };
  const onCancel = () => {
    deleteKey.value = undefined;
  };

  const onConfirmDelete = () => {
    const index = deleteIndex.value;
    if (index === -1) return;

    // 真实业务请发起请求
    const [removed] = data.value.splice(index, 1);
    deleteKey.value = undefined;
    const lastPage = Math.max(1, Math.ceil(data.value.length / pageSize.value));
    current.value = Math.min(current.value, lastPage);
    onDeleted?.(removed[rowKey]);
    MessagePlugin.success(t('components.deleteSuccess'));
  };

  return {
    rowKey,
    data,
    dataLoading,
    pagination,
    onPageChange,
    handleClickDelete,
    confirmVisible,
    confirmBody,
    onCancel,
    onConfirmDelete,
  };
}
