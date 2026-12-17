/** P0 新增 C 题库：编译运行、动态内存、作用域、标准库四章的低题量补充。 */
export const problems = [
  {
    id: 'p-stdc-version',
    title: '查看 C 标准版本宏',
    difficulty: '入门',
    tags: ['编译', '标准版本'],
    knowledge: 'build',
    statement: '用预定义宏 __STDC_VERSION__ 判断当前编译器是否支持 C11 或更高标准，输出 true 或 false。',
    input: '无输入。',
    output: '一行：true 或 false。',
    sample: ['输入：', '（无输入）', '输出：true'],
    hint: '__STDC_VERSION__ 在 C94 及以后由编译器预定义，C11 的值是 201112L。',
    code: String.raw`#include <stdio.h>

int main(void) {
    printf("%s\n", __STDC_VERSION__ >= 201112L ? "true" : "false");
    return 0;
}`.split('\n'),
    explain: [
      '__STDC_VERSION__ 是编译器预定义的版本宏，C99 为 199901L，C11 为 201112L，C17 为 201710L。',
      'C89/C90 不定义这个宏，所以严谨的写法要先 #ifdef __STDC_VERSION__ 再比较。',
      '版本宏适合做条件编译，让同一份源码在不同标准下选择不同实现。',
    ],
  },
  {
    id: 'p-read-until-eof',
    title: '读到文件末尾为止',
    difficulty: '简单',
    tags: ['输入输出', 'EOF', '编译运行'],
    knowledge: 'build',
    statement: '连续读入整数直到输入结束（EOF），输出所有整数的和。输入可能分成多行。',
    input: '若干行，每行若干个整数，直到 EOF。',
    output: '一行一个整数，表示所有整数的和。',
    sample: ['输入：', '1 2 3', '4', '输出：10'],
    hint: 'while (scanf("%d", &x) == 1) 循环累加；scanf 读不到整数时返回 0 或 EOF。',
    code: String.raw`#include <stdio.h>

int main(void) {
    int value;
    long long sum = 0;
    while (scanf("%d", &value) == 1) {
        sum += value;
    }
    printf("%lld\n", sum);
    return 0;
}`.split('\n'),
    explain: [
      'scanf 的返回值表示成功转换的项数，读到 EOF 时返回 EOF 宏（通常是 -1）。',
      '用 scanf(...) == 1 作为循环条件，可以同时处理正常输入、格式错误和文件结束。',
      '多行输入对 scanf 没有影响，空白字符（空格、换行、制表符）都会被自动跳过。',
    ],
  },
  {
    id: 'p-calloc-average',
    title: 'calloc 分配数组求平均',
    difficulty: '简单',
    tags: ['calloc', '动态内存'],
    knowledge: 'memory',
    statement: '读入 n 和 n 个整数，用 calloc 分配数组保存它们，输出平均值（保留一位小数），最后释放内存。',
    input: '第一行一个整数 n（1 ≤ n ≤ 100），第二行 n 个整数。',
    output: '一行一个实数，保留一位小数。',
    sample: ['输入：', '4', '1 2 3 4', '输出：2.5'],
    hint: 'calloc(n, sizeof(int)) 会把内存清零；malloc 不会初始化。用完记得 free。',
    code: String.raw`#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1 || n <= 0) return 1;
    int *values = calloc((size_t)n, sizeof(int));
    if (!values) return 1;
    long long sum = 0;
    for (int i = 0; i < n; i += 1) {
        if (scanf("%d", &values[i]) != 1) {
            free(values);
            return 1;
        }
        sum += values[i];
    }
    printf("%.1f\n", (double)sum / n);
    free(values);
    return 0;
}`.split('\n'),
    explain: [
      'calloc 分配 n 个元素并把每个字节置 0；malloc 只分配不初始化，内容是不确定的。',
      '分配后必须检查返回值是否为 NULL，否则后续写入会解引用空指针。',
      'free 之后指针不再有效，重复释放或继续访问都是未定义行为。',
    ],
  },
  {
    id: 'p-realloc-grow',
    title: 'realloc 动态扩容',
    difficulty: '中等',
    tags: ['realloc', '动态内存'],
    knowledge: 'memory',
    statement: '从标准输入连续读入整数直到 EOF，用 realloc 把数组容量按 2 倍增长，初始容量为 2。输出读入的元素个数和总和。',
    input: '若干行整数，直到 EOF。',
    output: '一行两个整数：元素个数和总和。',
    sample: ['输入：', '1 2 3 4 5', '输出：5 15'],
    hint: '扩容时先用临时指针接收 realloc 的返回值，成功后再赋回原指针，避免丢失原地址。',
    code: String.raw`#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int capacity = 2;
    int count = 0;
    long long sum = 0;
    int *values = malloc((size_t)capacity * sizeof(int));
    if (!values) return 1;
    int value;
    while (scanf("%d", &value) == 1) {
        if (count == capacity) {
            int nextCapacity = capacity * 2;
            int *grown = realloc(values, (size_t)nextCapacity * sizeof(int));
            if (!grown) {
                free(values);
                return 1;
            }
            values = grown;
            capacity = nextCapacity;
        }
        values[count] = value;
        sum += value;
        count += 1;
    }
    printf("%d %lld\n", count, sum);
    free(values);
    return 0;
}`.split('\n'),
    explain: [
      'realloc 可能原地扩展，也可能搬到新地址；直接写 p = realloc(p, n) 在失败时会丢失原指针。',
      '按 2 倍扩容可以让 n 次插入的总拷贝次数保持在 O(n)，避免每次只加一个元素。',
      '扩容失败时原数组仍然有效，应先处理错误再决定是否继续。',
    ],
  },
  {
    id: 'p-swap-by-value',
    title: '值传递与形参作用域',
    difficulty: '简单',
    tags: ['值传递', '作用域', '函数'],
    knowledge: 'scope',
    statement: '定义 swap(int a, int b) 交换两个形参的值。在 main 中读入 a、b 并调用 swap，输出调用后的 a 和 b，观察实参是否改变。',
    input: '一行两个整数 a、b。',
    output: '一行两个整数：调用 swap 后的 a 和 b。',
    sample: ['输入：', '3 5', '输出：3 5'],
    hint: 'C 采用值传递，形参是实参的副本；函数内交换只影响副本，不影响调用方的变量。',
    code: String.raw`#include <stdio.h>

static void swap(int a, int b) {
    int t = a;
    a = b;
    b = t;
}

int main(void) {
    int a, b;
    if (scanf("%d %d", &a, &b) != 2) return 1;
    swap(a, b);
    printf("%d %d\n", a, b);
    return 0;
}`.split('\n'),
    explain: [
      '值传递会把实参的值复制给形参，形参和实参是两块独立的存储。',
      '形参的生命周期只到函数返回，函数内的修改不会传播回调用方。',
      '要真正交换实参，需要传指针：void swap(int *a, int *b)，调用时写 swap(&a, &b)。',
    ],
  },
  {
    id: 'p-block-shadow',
    title: '块作用域与变量遮蔽',
    difficulty: '入门',
    tags: ['作用域', '块', '变量遮蔽'],
    knowledge: 'scope',
    statement: '在 main 中定义 x = 1，在内层块定义同名 x = 2，先输出内层 x，再输出退出块后的 x。',
    input: '无输入。',
    output: '一行两个整数，用空格分隔：2 1。',
    sample: ['输入：', '（无输入）', '输出：2 1'],
    hint: '内层块的 int x = 2 会遮蔽外层 x，块结束后外层 x 恢复可见。',
    code: String.raw`#include <stdio.h>

int main(void) {
    int x = 1;
    {
        int x = 2;
        printf("%d ", x);
    }
    printf("%d\n", x);
    return 0;
}`.split('\n'),
    explain: [
      'C 的作用域由块（一对花括号）界定，内层声明会遮蔽外层同名变量。',
      '遮蔽不是赋值：内层 x 是另一个对象，有自己的存储和生命周期。',
      '过度使用同名遮蔽会降低可读性，编译器 -Wshadow 可以帮助发现这类问题。',
    ],
  },
  {
    id: 'p-qsort-int',
    title: 'qsort 排序整数',
    difficulty: '简单',
    tags: ['qsort', '标准库', '排序'],
    knowledge: 'stdlib',
    statement: '读入 n 个整数，用 qsort 按升序排序后输出。',
    input: '第一行一个整数 n（1 ≤ n ≤ 100），第二行 n 个整数。',
    output: '一行 n 个升序排列的整数，用空格分隔。',
    sample: ['输入：', '5', '5 1 4 2 8', '输出：1 2 4 5 8'],
    hint: '比较函数接收两个 const void *，先转成 const int *，再按解引用后的值返回负数 / 0 / 正数。',
    code: String.raw`#include <stdio.h>
#include <stdlib.h>

static int cmp_int(const void *left, const void *right) {
    int a = *(const int *)left;
    int b = *(const int *)right;
    return (a > b) - (a < b);
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1 || n <= 0) return 1;
    int values[1000];
    for (int i = 0; i < n; i += 1) {
        if (scanf("%d", &values[i]) != 1) return 1;
    }
    qsort(values, (size_t)n, sizeof(int), cmp_int);
    for (int i = 0; i < n; i += 1) {
        printf("%d%s", values[i], i + 1 == n ? "\n" : " ");
    }
    return 0;
}`.split('\n'),
    explain: [
      'qsort 是泛型排序，元素大小和比较规则都由调用方提供，因此能排序任意类型。',
      '比较函数必须返回负数、0、正数三种结果；用 (a > b) - (a < b) 可以避免直接相减溢出。',
      'qsort 不保证稳定排序，需要稳定结果时要自己加次级比较键或改用稳定算法。',
    ],
  },
  {
    id: 'p-bsearch-int',
    title: 'bsearch 二分查找',
    difficulty: '中等',
    tags: ['bsearch', '标准库', '查找'],
    knowledge: 'stdlib',
    statement: '读入 n 个升序整数和目标值 key，用 bsearch 查找 key，找到输出它的下标（从 0 开始），找不到输出 -1。',
    input: '第一行一个整数 n（1 ≤ n ≤ 100），第二行 n 个升序整数，第三行一个整数 key。',
    output: '一行一个整数：下标或 -1。',
    sample: ['输入：', '5', '1 3 5 7 9', '7', '输出：3'],
    hint: 'bsearch 返回指向命中元素的 void *，用它减去数组首地址再除以元素大小，就得到下标。',
    code: String.raw`#include <stdio.h>
#include <stdlib.h>

static int cmp_int(const void *key, const void *element) {
    int a = *(const int *)key;
    int b = *(const int *)element;
    return (a > b) - (a < b);
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1 || n <= 0) return 1;
    int values[1000];
    for (int i = 0; i < n; i += 1) {
        if (scanf("%d", &values[i]) != 1) return 1;
    }
    int key;
    if (scanf("%d", &key) != 1) return 1;
    int *hit = bsearch(&key, values, (size_t)n, sizeof(int), cmp_int);
    if (!hit) {
        printf("-1\n");
        return 0;
    }
    printf("%ld\n", (long)(hit - values));
    return 0;
}`.split('\n'),
    explain: [
      'bsearch 要求数组已经有序，否则结果未定义；它返回命中元素的指针，失败时返回 NULL。',
      '指针相减得到的是元素个数而不是字节数，所以不需要再除以 sizeof(int)。',
      'bsearch 的复杂度是 O(log n)，适合静态有序数据的反复查找；动态插入应改用平衡树或哈希表。',
    ],
  },
]
