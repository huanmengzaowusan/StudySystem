/** P0 新增 C 题库：C 标准与可移植性、C11/C23 现代特性两章。 */
export const problems = [
  {
    id: 'p-std-inttypes',
    title: '固定宽度整数与格式宏',
    difficulty: '入门',
    tags: ['stdint', '可移植性'],
    knowledge: 'standards',
    statement: '包含 <stdint.h> 和 <inttypes.h>，用 int32_t 读入两个整数并输出它们的和，读入和输出都使用 SCNd32 / PRId32 格式宏。',
    input: '一行两个整数（均在 int32_t 范围内）。',
    output: '一行一个整数，表示两数之和。',
    sample: ['输入：', '1 2', '输出：3'],
    hint: 'scanf 用 "%" SCNd32，printf 用 "%" PRId32，两个宏都在 <inttypes.h> 中。',
    code: String.raw`#include <stdio.h>
#include <stdint.h>
#include <inttypes.h>

int main(void) {
    int32_t a, b;
    if (scanf("%" SCNd32 " %" SCNd32, &a, &b) != 2) return 1;
    int32_t sum = a + b;
    printf("%" PRId32 "\n", sum);
    return 0;
}`.split('\n'),
    explain: [
      'int 的宽度随平台变化，int32_t 明确要求恰好 32 位，适合需要固定宽度的场景。',
      'PRId32 / SCNd32 会展开成与 int32_t 匹配的格式串，避免手写 %d 在 long 为 64 位的平台上出错。',
      '如果平台没有正好 32 位的类型，int32_t 就不会定义；需要"至少 N 位"时改用 int_least32_t。',
    ],
  },
  {
    id: 'p-std-sizeof',
    title: 'sizeof 与标准保证',
    difficulty: '简单',
    tags: ['sizeof', '可移植性'],
    knowledge: 'standards',
    statement: '输出两个判断结果：sizeof(char) 是否等于 1，sizeof(int) 是否不小于 sizeof(short)。两者都是 C 标准保证的性质。',
    input: '无输入。',
    output: '一行两个 true / false，用空格分隔。',
    sample: ['输入：', '（无输入）', '输出：true true'],
    hint: 'sizeof 的结果类型是 size_t，用 %zu 输出；比较表达式直接放进条件运算符即可。',
    code: String.raw`#include <stdio.h>

int main(void) {
    printf("%s %s\n",
           sizeof(char) == 1 ? "true" : "false",
           sizeof(int) >= sizeof(short) ? "true" : "false");
    return 0;
}`.split('\n'),
    explain: [
      'C 标准规定 sizeof(char) 恒为 1，且 sizeof(short) <= sizeof(int) <= sizeof(long) <= sizeof(long long)。',
      '标准只规定最小范围，不规定具体字节数；同一份代码在 32 位和 64 位平台上 sizeof(long) 可能不同。',
      'sizeof 是编译期运算符，不是函数；对数组使用时要区分数组和退化为指针的形参。',
    ],
  },
  {
    id: 'p-std-limits',
    title: 'limits.h 的最小保证',
    difficulty: '简单',
    tags: ['limits', '可移植性'],
    knowledge: 'standards',
    statement: '包含 <limits.h>，输出两个判断：INT_MAX 是否大于 32767，CHAR_BIT 是否等于 8。',
    input: '无输入。',
    output: '一行两个 true / false，用空格分隔。',
    sample: ['输入：', '（无输入）', '输出：true true'],
    hint: '标准保证 int 至少 16 位，所以 INT_MAX 至少 32767；CHAR_BIT 在常见平台上为 8。',
    code: String.raw`#include <stdio.h>
#include <limits.h>

int main(void) {
    printf("%s %s\n",
           INT_MAX > 32767 ? "true" : "false",
           CHAR_BIT == 8 ? "true" : "false");
    return 0;
}`.split('\n'),
    explain: [
      'INT_MAX 的最小保证值是 32767，实际平台通常是 2147483647。',
      'CHAR_BIT 表示一个字节的位数，标准要求至少 8；绝大多数平台是 8。',
      '需要精确宽度时用 stdint.h，需要"至少多少位"时用 limits.h 的保证值做条件编译。',
    ],
  },
  {
    id: 'p-std-bool',
    title: 'stdbool 布尔类型',
    difficulty: '入门',
    tags: ['stdbool', '可移植性'],
    knowledge: 'standards',
    statement: '包含 <stdbool.h>，读入两个整数 a、b，用 bool 保存 a > b 的结果并输出 true 或 false。',
    input: '一行两个整数 a、b。',
    output: '一行：true 或 false。',
    sample: ['输入：', '3 5', '输出：false'],
    hint: 'bool greater = a > b; 输出时用 greater ? "true" : "false"。',
    code: String.raw`#include <stdio.h>
#include <stdbool.h>

int main(void) {
    int a, b;
    if (scanf("%d %d", &a, &b) != 2) return 1;
    bool greater = a > b;
    printf("%s\n", greater ? "true" : "false");
    return 0;
}`.split('\n'),
    explain: [
      'C99 起 <stdbool.h> 提供 bool、true、false，本质上是 _Bool 和整数常量 1、0。',
      'C23 把 bool、true、false 变成关键字，不再需要包含头文件。',
      '关系运算符的结果是 int 类型的 0 或 1，赋给 bool 时才会转换。',
    ],
  },
  {
    id: 'p-std-alignof',
    title: '_Alignof 对齐查询',
    difficulty: '中等',
    tags: ['对齐', 'C11', '可移植性'],
    knowledge: 'standards',
    statement: '用 C11 的 _Alignof 输出两个判断：char 的对齐是否等于 1，int 的对齐是否不小于 1。',
    input: '无输入。',
    output: '一行两个 true / false，用空格分隔。',
    sample: ['输入：', '（无输入）', '输出：true true'],
    hint: '_Alignof(char) 返回 char 的对齐字节数；结果类型是 size_t。',
    code: String.raw`#include <stdio.h>

int main(void) {
    printf("%s %s\n",
           _Alignof(char) == 1 ? "true" : "false",
           _Alignof(int) >= 1 ? "true" : "false");
    return 0;
}`.split('\n'),
    explain: [
      '_Alignof 是 C11 引入的对齐查询运算符，返回类型所需的字节对齐数。',
      '结构体成员之间可能插入填充字节，结构体大小往往大于成员大小之和。',
      '需要手动控制布局时可用 _Alignas 指定对齐，跨平台序列化还要注意字节序。',
    ],
  },
  {
    id: 'p-c11-generic',
    title: '泛型选择宏',
    difficulty: '简单',
    tags: ['_Generic', 'C11', '泛型宏'],
    knowledge: 'modern-c',
    statement: '用 _Generic 定义 TYPE_NAME(x)，对 int、double、char * 分别返回 "int"、"double"、"string"，其他类型返回 "other"。读入一个整数并输出它的类型名。',
    input: '一行一个整数。',
    output: '一行：int。',
    sample: ['输入：', '5', '输出：int'],
    hint: '#define TYPE_NAME(x) _Generic((x), int: "int", double: "double", char *: "string", default: "other")。',
    code: String.raw`#include <stdio.h>

#define TYPE_NAME(x) _Generic((x), \
    int: "int",                    \
    double: "double",              \
    char *: "string",              \
    default: "other")

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    printf("%s\n", TYPE_NAME(n));
    return 0;
}`.split('\n'),
    explain: [
      '_Generic 在编译期根据表达式的类型选择分支，不进行运行期判断。',
      '匹配依据是表达式的类型，不是值；整型提升和数组退化会影响匹配结果。',
      '泛型宏常与 sizeof、类型名打印、安全的 min/max 宏配合使用，是 C11 实现"轻量泛型"的主要手段。',
    ],
  },
  {
    id: 'p-c11-atomic',
    title: '原子整数累加',
    difficulty: '中等',
    tags: ['stdatomic', 'C11', '并发'],
    knowledge: 'modern-c',
    statement: '用 <stdatomic.h> 的 atomic_int 保存累加和，把 1 到 n 依次加入，最后用 atomic_load 读出并输出。',
    input: '一行一个整数 n（1 ≤ n ≤ 10000）。',
    output: '一行一个整数，表示 1 + 2 + ... + n。',
    sample: ['输入：', '5', '输出：15'],
    hint: 'atomic_int sum = 0; 用 atomic_fetch_add(&sum, i) 累加，用 atomic_load(&sum) 读取。',
    code: String.raw`#include <stdio.h>
#include <stdatomic.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    atomic_int sum = 0;
    for (int i = 1; i <= n; i += 1) {
        atomic_fetch_add(&sum, i);
    }
    printf("%d\n", atomic_load(&sum));
    return 0;
}`.split('\n'),
    explain: [
      '原子操作保证多线程并发访问时不会出现数据竞争，单线程下结果与普通 int 相同。',
      'atomic_fetch_add 是"读取-修改-写回"的原子版本，默认使用最严格的内存序。',
      '原子类型不是锁，复杂的多变量不变量仍需互斥量保护。',
    ],
  },
  {
    id: 'p-c11-thread-local',
    title: '线程局部存储',
    difficulty: '简单',
    tags: ['_Thread_local', 'C11', '存储类'],
    knowledge: 'modern-c',
    statement: '用 _Thread_local 定义线程局部计数器，主线程把它从 0 开始累加 n 次，输出最终值。',
    input: '一行一个整数 n（1 ≤ n ≤ 1000）。',
    output: '一行一个整数 n。',
    sample: ['输入：', '3', '输出：3'],
    hint: '_Thread_local int counter = 0; 每个线程都有独立副本，主线程累加后输出即可。',
    code: String.raw`#include <stdio.h>

_Thread_local int counter = 0;

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    for (int i = 0; i < n; i += 1) counter += 1;
    printf("%d\n", counter);
    return 0;
}`.split('\n'),
    explain: [
      '_Thread_local 是 C11 的线程局部存储说明符，每个线程看到独立的变量副本。',
      '线程局部变量适合保存 errno、随机数状态、每线程缓存等不该共享的数据。',
      '它与 static 可以组合使用，但生命周期仍与线程绑定，线程结束时销毁。',
    ],
  },
  {
    id: 'p-c11-static-assert',
    title: '编译期断言',
    difficulty: '入门',
    tags: ['_Static_assert', 'C11', '编译期检查'],
    knowledge: 'modern-c',
    statement: '用 _Static_assert 在编译期检查 sizeof(int) >= 2 和 sizeof(char) == 1，两个断言都通过时输出 OK。',
    input: '无输入。',
    output: '一行：OK。',
    sample: ['输入：', '（无输入）', '输出：OK'],
    hint: '_Static_assert(条件, "提示信息"); 放在函数外或函数内都可以。',
    code: String.raw`#include <stdio.h>

_Static_assert(sizeof(int) >= 2, "int must be at least 16 bits");
_Static_assert(sizeof(char) == 1, "char must be one byte");

int main(void) {
    printf("OK\n");
    return 0;
}`.split('\n'),
    explain: [
      '_Static_assert 在编译期求值，条件不成立时直接编译失败，不产生运行时代码。',
      'assert 是运行期断言，可以被 NDEBUG 关闭；_Static_assert 永远参与编译。',
      '它常用于检查类型宽度、结构体大小、枚举范围等平台相关假设。',
    ],
  },
  {
    id: 'p-c11-anonymous-union',
    title: '匿名联合体',
    difficulty: '中等',
    tags: ['匿名联合体', 'C11', '结构体'],
    knowledge: 'modern-c',
    statement: '定义一个结构体 Value，内含匿名 union，成员为 int i 和 float f。读入一个整数写入 i，输出 i 的值，并判断结构体大小是否不小于 4。',
    input: '一行一个整数。',
    output: '一行：整数值和一个 true / false，用空格分隔。',
    sample: ['输入：', '7', '输出：7 true'],
    hint: 'struct Value { union { int i; float f; }; }; 匿名 union 的成员可以直接用 v.i 访问。',
    code: String.raw`#include <stdio.h>

struct Value {
    union {
        int i;
        float f;
    };
};

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    struct Value v;
    v.i = n;
    printf("%d %s\n", v.i, sizeof(struct Value) >= 4 ? "true" : "false");
    return 0;
}`.split('\n'),
    explain: [
      '匿名 union 没有成员名，其成员被提升到外层结构体的作用域，可以直接用 v.i 访问。',
      'union 的所有成员共享同一块存储，同一时间只有一个成员的值有意义。',
      'C11 之前匿名 union 是编译器扩展，C11 将其标准化；结构体大小至少等于最大成员的大小。',
    ],
  },
]
