import type {TutorialData} from '../../core/types';

export const pythonListComprehension: TutorialData = {
  id: 'python-list-comprehension',
  title: 'Python 列表推导式入门',
  subtitle: '用一行代码写出清晰的列表',
  author: 'Kiro 教程示例',
  steps: [
    {
      title: '什么是列表推导式',
      narration: '列表推导式是 Python 中用一行代码创建列表的简洁写法。它能让代码更短，也更容易阅读。',
      bullets: ['一行代码生成新列表', '替代简单的 for 循环', '可以同时做转换和过滤'],
    },
    {
      title: '传统写法：for 循环',
      narration: '假设我们要得到 0 到 9 每个数的平方。传统做法是先创建空列表，再在循环里逐个追加。',
      code: {
        language: 'python',
        fileName: 'loop.py',
        content: `squares = []
for x in range(10):
    squares.append(x * x)

print(squares)
# [0, 1, 4, 9, 16, 25, 36, 49, 64, 81]`,
        highlightLines: [2, 3],
      },
    },
    {
      title: '推导式写法',
      narration: '用列表推导式，同样的逻辑只需要一行。方括号里依次写出表达式和 for 子句即可。',
      bullets: ['表达式：x * x', '循环：for x in range(10)', '结果是一个新列表'],
      code: {
        language: 'python',
        fileName: 'comprehension.py',
        content: `squares = [x * x for x in range(10)]

print(squares)
# [0, 1, 4, 9, 16, 25, 36, 49, 64, 81]`,
        highlightLines: [1],
      },
    },
    {
      title: '加上条件过滤',
      narration: '在末尾加上 if 条件，就能只保留满足条件的元素。比如这里只计算偶数的平方。',
      bullets: ['if 写在 for 之后', '不满足条件的元素被跳过'],
      code: {
        language: 'python',
        fileName: 'filter.py',
        content: `even_squares = [x * x for x in range(10) if x % 2 == 0]

print(even_squares)
# [0, 4, 16, 36, 64]`,
        highlightLines: [1],
      },
    },
    {
      title: '使用建议',
      narration: '列表推导式适合简单的转换和过滤。如果逻辑太复杂，写成普通循环反而更清晰。',
      bullets: ['逻辑简单时优先使用', '嵌套超过两层就改回循环', '可读性永远第一'],
    },
  ],
  outroText: '动手试一试：用推导式取出单词列表中所有长度大于 3 的单词。',
};
