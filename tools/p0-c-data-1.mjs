/** P0 新增 C 题库：预处理与调试两章。 */
export const problems = [
  {
    id: 'p-macro-square',
    title: '宏定义求平方',
    difficulty: '入门',
    tags: ['宏', '预处理'],
    knowledge: 'preprocessor',
    statement: '读入一个整数 n，用函数式宏 SQUARE(x) 计算并输出 n 的平方。要求宏的参数和整体都加括号，避免运算符优先级问题。',
    input: '一行一个整数 n（-1000 ≤ n ≤ 1000）。',
    output: '一行一个整数，表示 n 的平方。',
    sample: ['输入：', '-7', '输出：49'],
    hint: '写成 #define SQUARE(x) ((x) * (x))；如果只写 x * x，SQUARE(n + 1) 会展开成 n + 1 * n + 1。',
    code: String.raw`#include <stdio.h>

#define SQUARE(x) ((x) * (x))

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    printf("%d\n", SQUARE(n));
    return 0;
}`.split('\n'),
    explain: [
      '宏在预处理阶段做纯文本替换，不进行类型检查，也不分配栈帧。',
      '参数和整个表达式都加括号，才能保证 SQUARE(a + b) 展开为 ((a + b) * (a + b)) 而不是 a + b * a + b。',
      '宏参数如果带副作用（如 SQUARE(i++)），会被求值多次，这是宏相比函数的主要风险。',
    ],
  },
  {
    id: 'p-macro-max',
    title: '带参宏求最大值',
    difficulty: '简单',
    tags: ['宏', '预处理'],
    knowledge: 'preprocessor',
    statement: '读入两个整数 a、b，用宏 MAX(a, b) 输出较大值。请说明为什么 MAX(i++, j++) 这样的调用是危险的。',
    input: '一行两个整数 a、b（-10000 ≤ a, b ≤ 10000）。',
    output: '一行一个整数，表示较大值。',
    sample: ['输入：', '3 8', '输出：8'],
    hint: '宏体写成 ((a) > (b) ? (a) : (b))，注意条件运算符的优先级低于比较运算符。',
    code: String.raw`#include <stdio.h>

#define MAX(a, b) ((a) > (b) ? (a) : (b))

int main(void) {
    int a, b;
    if (scanf("%d %d", &a, &b) != 2) return 1;
    printf("%d\n", MAX(a, b));
    return 0;
}`.split('\n'),
    explain: [
      '宏展开后 a 和 b 各出现两次，MAX(i++, j++) 会让 i 和 j 自增两次。',
      '条件运算符 ?: 的优先级低于 >，所以宏体整体必须加括号。',
      '需要类型安全和单次求值时，应改用 inline 函数或 C11 的 _Generic 泛型宏。',
    ],
  },
  {
    id: 'p-conditional-compile',
    title: '条件编译分级输出',
    difficulty: '简单',
    tags: ['条件编译', '预处理'],
    knowledge: 'preprocessor',
    statement: '程序里定义 LEVEL 为 2，用条件编译指令让它在 LEVEL >= 2 时输出 advanced，否则输出 basic。把 LEVEL 改成 1 重新编译，输出应变为 basic。',
    input: '无输入。',
    output: '一行字符串：advanced 或 basic。',
    sample: ['输入：', '（无输入）', '输出：advanced'],
    hint: '#if LEVEL >= 2 ... #else ... #endif；被排除的分支不会参与编译。',
    code: String.raw`#include <stdio.h>

#define LEVEL 2

int main(void) {
#if LEVEL >= 2
    printf("advanced\n");
#else
    printf("basic\n");
#endif
    return 0;
}`.split('\n'),
    explain: [
      '#if 在预处理阶段求值，条件为假的分支不会生成目标代码。',
      '#ifdef 只判断宏是否定义，#if 还能比较数值，适合版本分级和功能开关。',
      '条件编译常用于跨平台适配、调试开关和按配置裁剪功能，比运行期 if 更彻底。',
    ],
  },
  {
    id: 'p-macro-stringify',
    title: '字符串化与记号连接',
    difficulty: '中等',
    tags: ['宏', '字符串化', '预处理'],
    knowledge: 'preprocessor',
    statement: '用 # 把宏参数转成字符串，用 ## 连接两个记号。输出 STR(hello) 和 CAT(12, 34) 的结果，两者用空格分隔。',
    input: '无输入。',
    output: '一行：hello 1234。',
    sample: ['输入：', '（无输入）', '输出：hello 1234'],
    hint: 'STR(x) 展开为 #x，CAT(a, b) 展开为 a##b；## 两侧的记号会被拼成一个新记号。',
    code: String.raw`#include <stdio.h>

#define STR(x) #x
#define CAT(a, b) a##b

int main(void) {
    printf("%s %d\n", STR(hello), CAT(12, 34));
    return 0;
}`.split('\n'),
    explain: [
      '# 只能出现在函数式宏的参数位置，把实参的原始拼写转成字符串字面量。',
      '## 把左右两个记号粘贴成一个记号，CAT(12, 34) 会得到整数 1234。',
      '如果参数本身是宏，想先展开再字符串化，需要再加一层间接宏，例如 #define XSTR(x) STR(x)。',
    ],
  },
  {
    id: 'p-macro-variadic',
    title: '可变参数日志宏',
    difficulty: '中等',
    tags: ['宏', '可变参数', '预处理'],
    knowledge: 'preprocessor',
    statement: '定义可变参数宏 LOG(fmt, ...)，在格式化输出前加上 "[LOG] " 前缀并换行。读入一个整数 n，输出 n 的值。',
    input: '一行一个整数 n。',
    output: '一行：[LOG] n=整数。',
    sample: ['输入：', '42', '输出：[LOG] n=42'],
    hint: '宏体写成 printf("[LOG] " fmt "\\n", __VA_ARGS__)；C99 起支持可变参数宏。',
    code: String.raw`#include <stdio.h>

#define LOG(fmt, ...) printf("[LOG] " fmt "\n", __VA_ARGS__)

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    LOG("n=%d", n);
    return 0;
}`.split('\n'),
    explain: [
      '__VA_ARGS__ 代表 ... 捕获到的全部实参，只在可变参数宏里可用。',
      'fmt 是字符串字面量，编译器会把 "[LOG] " 和 fmt 拼接成一个格式串。',
      '可变参数为空时，标准 C 写法需要 __VA_OPT__（C23）或编译器扩展 ##__VA_ARGS__，否则会多出一个逗号。',
    ],
  },
  {
    id: 'p-assert-positive',
    title: '用 assert 检查输入',
    difficulty: '入门',
    tags: ['assert', '调试', '错误处理'],
    knowledge: 'debug',
    statement: '读入 n 和 n 个整数，用 assert(n > 0) 检查输入规模，然后输出所有整数的和。评测输入保证 n > 0。',
    input: '第一行一个整数 n（1 ≤ n ≤ 100），第二行 n 个整数。',
    output: '一行一个整数，表示所有整数的和。',
    sample: ['输入：', '3', '1 2 3', '输出：6'],
    hint: '包含 <assert.h>；assert 在定义 NDEBUG 时会被编译掉。',
    code: String.raw`#include <stdio.h>
#include <assert.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    assert(n > 0);
    int sum = 0;
    for (int i = 0; i < n; i += 1) {
        int value;
        if (scanf("%d", &value) != 1) return 1;
        sum += value;
    }
    printf("%d\n", sum);
    return 0;
}`.split('\n'),
    explain: [
      'assert 用于捕捉"程序内部不该发生"的状态，不是给用户输入做友好提示。',
      '定义 NDEBUG 后 assert 会消失，所以断言表达式里不要放有副作用的代码。',
      '需要面向用户的错误处理时，应显式检查并输出错误信息，而不是依赖 assert。',
    ],
  },
  {
    id: 'p-strtol-parse',
    title: '用 strtol 安全解析整数',
    difficulty: '简单',
    tags: ['strtol', 'errno', '错误处理'],
    knowledge: 'debug',
    statement: '读入一个不含空白的字符串，用 strtol 解析为长整数。如果字符串含非法字符或超出 long 范围，输出 invalid；否则输出解析结果。评测输入保证是合法整数。',
    input: '一行一个字符串（长度不超过 63，不含空白）。',
    output: '一行：解析出的整数，或 invalid。',
    sample: ['输入：', '12345', '输出：12345'],
    hint: '解析前把 errno 置 0；用 endptr 检查是否整串都被消费，用 ERANGE 判断溢出。',
    code: String.raw`#include <stdio.h>
#include <stdlib.h>
#include <errno.h>
#include <limits.h>

int main(void) {
    char buf[64];
    if (scanf("%63s", buf) != 1) return 1;
    errno = 0;
    char *end = NULL;
    long value = strtol(buf, &end, 10);
    if (errno == ERANGE || end == buf || *end != '\0') {
        printf("invalid\n");
        return 0;
    }
    printf("%ld\n", value);
    return 0;
}`.split('\n'),
    explain: [
      'atoi 无法报告错误；strtol 通过 endptr 和 errno 提供完整的失败信息。',
      'errno 是全局状态，调用前必须手动清零，否则会残留上一次调用的错误。',
      'end == buf 表示一个字符都没解析；*end != \'\\0\' 表示只解析了前缀，后面还有非法字符。',
    ],
  },
  {
    id: 'p-input-validate',
    title: '防御性输入校验',
    difficulty: '简单',
    tags: ['错误处理', '边界检查'],
    knowledge: 'debug',
    statement: '读入 n，如果 n 不在 1..100 范围内，输出 invalid；否则再读入 n 个整数并输出最大值。',
    input: '第一行一个整数 n，随后 n 个整数（n 在范围内时）。',
    output: '一行：最大值，或 invalid。',
    sample: ['输入：', '5', '3 9 2 7 1', '输出：9'],
    hint: '先检查 scanf 的返回值，再检查 n 的范围；读入数组时同样要检查每次 scanf。',
    code: String.raw`#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1 || n < 1 || n > 100) {
        printf("invalid\n");
        return 0;
    }
    int best = 0;
    for (int i = 0; i < n; i += 1) {
        int value;
        if (scanf("%d", &value) != 1) {
            printf("invalid\n");
            return 0;
        }
        if (i == 0 || value > best) best = value;
    }
    printf("%d\n", best);
    return 0;
}`.split('\n'),
    explain: [
      'scanf 的返回值是成功转换的项数，不检查它就无法发现输入格式错误。',
      '边界值（n = 1、n = 100、全负数）是输入校验最容易漏测的地方。',
      '防御性编程的原则是：所有外部输入都不可信，先校验再使用。',
    ],
  },
  {
    id: 'p-debug-log',
    title: '条件编译调试日志',
    difficulty: '中等',
    tags: ['调试', '条件编译', '日志'],
    knowledge: 'debug',
    statement: '定义 DEBUG 为 1，用条件编译让程序先输出一行调试信息 debug: n=整数，再输出结果 result=两倍值。把 DEBUG 改成 0 重新编译，调试信息应消失。',
    input: '一行一个整数 n。',
    output: '两行：debug: n=整数 和 result=整数。',
    sample: ['输入：', '5', '输出：debug: n=5', 'result=10'],
    hint: '用 #if DEBUG 包住调试 printf，#endif 结束；发布版本用 -DDEBUG=0 覆盖。',
    code: String.raw`#include <stdio.h>

#define DEBUG 1

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
#if DEBUG
    printf("debug: n=%d\n", n);
#endif
    printf("result=%d\n", n * 2);
    return 0;
}`.split('\n'),
    explain: [
      '条件编译在预处理阶段生效，关闭的调试代码不会进入最终二进制，没有运行期开销。',
      '#if DEBUG 依赖宏的数值；#ifdef DEBUG 只判断是否定义，两者语义不同。',
      '实际工程中通常把日志封装成宏，配合 __FILE__、__LINE__ 定位问题，并用编译选项统一开关。',
    ],
  },
  {
    id: 'p-safe-copy',
    title: '带容量检查的字符串拷贝',
    difficulty: '中等',
    tags: ['边界检查', '字符串', '工程实践'],
    knowledge: 'debug',
    statement: '实现 safe_copy(dst, cap, src)：当 src 的长度（含结尾 \\0）超过 cap 时返回 -1 且不写入，否则复制并返回 0。读入一个字符串和目标容量 cap，输出复制结果或 too long。评测输入保证可以放下。',
    input: '第一行一个不含空白的字符串（长度不超过 50），第二行一个整数 cap。',
    output: '一行：复制后的字符串，或 too long。',
    sample: ['输入：', 'hello', '10', '输出：hello'],
    hint: '先用 strlen(src) + 1 计算所需空间，再决定是否复制；strncpy 不保证补 \\0。',
    code: String.raw`#include <stdio.h>
#include <string.h>

static int safe_copy(char *dst, size_t cap, const char *src) {
    size_t need = strlen(src) + 1;
    if (need > cap) return -1;
    memcpy(dst, src, need);
    return 0;
}

int main(void) {
    char src[64];
    int cap;
    if (scanf("%63s", src) != 1) return 1;
    if (scanf("%d", &cap) != 1 || cap <= 0) return 1;
    char dst[64];
    if (safe_copy(dst, (size_t)cap, src) != 0) {
        printf("too long\n");
        return 0;
    }
    printf("%s\n", dst);
    return 0;
}`.split('\n'),
    explain: [
      'strncpy 在源串长度达到 n 时不会自动补结尾 \\0，是 C 字符串处理的经典坑。',
      '容量参数 cap 表示目标缓冲区的总字节数，计算所需空间时要包含结尾 \\0。',
      '函数返回错误码而不是直接终止程序，便于调用方决定回滚、提示或重试。',
    ],
  },
]
