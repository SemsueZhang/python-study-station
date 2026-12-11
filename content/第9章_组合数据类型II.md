# 第9章 组合数据类型 II

怎样从一段中文里找出被提到最多的人？“玄德”和“刘备”可以指同一个人，“将军”却可能指不同的人。本章沿着课件的三个主题学习列表推导式、jieba 中文分词和文本词频统计。先接着[第8章的字典与键值映射](第8章_组合数据类型.md#11-字典与键值映射)学习怎样查、改、删，再用字典把分散在文本中的称呼汇总起来。

## 1. 按键访问与遍历字典

在 `capitals = {"中国": "北京", "法国": "巴黎"}` 中，国家是键，首都是值。直接写 `for country in capitals` 会依次得到键。要同时用到国家和首都，可以遍历 `items()`，用两个变量接住每对键和值。

```python
capitals = {"中国": "北京", "法国": "巴黎"}
keys = capitals.keys()
capitals["日本"] = "东京"

print("北京" in capitals)
print(list(keys))
print(list(capitals.values()))
for country, city in capitals.items():
    print(country, city)
```

第一行输出 `False`，因为 `in capitals` 检查键。要查值可以写 `"北京" in capitals.values()`。`keys()`、`values()`、`items()` 返回的视图会反映字典后续的变化，因此先取得的 `keys` 也包含后来加入的 `"日本"`。在 Python 3.7 及以上版本，遍历按插入顺序进行。

## 2. 查询、删除与默认值

| 写法 | 键存在时 | 键缺失时 |
| --- | --- | --- |
| `d[k]` | 取出对应值，保留键值对 | 产生 `KeyError` |
| `d.get(k, default)` | 返回对应值，保留键值对 | 返回默认值；省略默认值时返回 `None` |
| `d.pop(k, default)` | 返回对应值，并删除键值对 | 返回给出的默认值；省略默认值时产生 `KeyError` |
| `del d[k]` | 删除对应键值对 | 产生 `KeyError` |

```python
scores = {"小林": 82, "小周": 90}
print(scores.get("小陈", 0), len(scores))
scores["小林"] = 95
print(scores.popitem())
print(scores.pop("小陈", 0))
del scores["小林"]
print(scores)
```

输出依次为 `0 2`、`('小周', 90)`、`0` 和 `{}`。`get` 读取缺失键时不会把它写入字典。Python 3.7 及以上版本的 `popitem()` 弹出最后插入的键值对，更新“小林”的分数保留了原来的插入位置。对空字典调用 `popitem()` 会产生 `KeyError`。如果要一次清空全部记录，可以直接调用 `scores.clear()`。

## 3. 从循环写出列表推导式

处理一批数据时，可以把“遍历、筛选、生成结果”写成 `[表达式 for 变量 in 可迭代对象 if 条件]`。阅读时先看 `for` 取到了谁，再看 `if` 是否放行，最后计算开头的表达式。省略 `if` 会保留每一项。

```python
squares = []
for x in range(6):
    if x % 2 == 0:
        squares.append(x * x)

print(squares)
print([x * x for x in range(6) if x % 2 == 0])
```

两行均输出 `[0, 4, 16]`。`range(6)` 给出 0 至 5，其中 0、2、4 通过筛选。结果列表保持遍历顺序。

```python
fruit = [" banana", " loganberry ", "passion fruit "]
cleaned = [name.strip() for name in fruit]
print(cleaned)
print(fruit[0] == " banana")
```

输出 `['banana', 'loganberry', 'passion fruit']` 和 `True`。`strip()` 清除字符串两端的空白，保留 `passion fruit` 中间的空格。推导式把处理结果放进新列表。

## 4. 找出全部位置与展开嵌套循环

一组分数的最高分可能出现多次。`scores.index(max(scores))` 只能找到第一次出现的位置。课件的办法是先算最大值，再遍历所有下标。

```python
scores = [10, 5, 6, 10, 1]
highest = max(scores)
positions = [i for i in range(len(scores)) if scores[i] == highest]
print(positions)
```

输出 `[0, 3]`。开头的表达式是 `i`，因此结果保存下标。把 `max(scores)` 放在循环外只需求一次最大值。这个例子假设至少有一个分数，空列表没有最大元素。

```python
rows = [[1, 2], [], [3, 4, 5]]
print([value for row in rows for value in row if value % 2 == 1])
```

输出 `[1, 3, 5]`。两个 `for` 按从左到右的顺序对应外层和内层循环。每取出一行就遍历其中的元素，遇到空行时内层循环执行零次。

## 5. 用 jieba 做中文分词

英文单词之间常有空格，中文句子里的词界通常需要推断。jieba 的精确模式利用词典中的候选词和词频选择切分路径，也可借助模型识别未登录词。`jieba.lcut(text)` 返回词语列表，标点也可能出现在列表中。

在自己的 Python 环境中，可以在终端执行 `python -m pip install jieba`。网页里的分词示例会自动加载 jieba 0.42.1。

```python
import jieba

print(jieba.lcut("中国是一个伟大的国家"))
print(jieba.lcut("蟒蛇语言真有趣"))
jieba.add_word("蟒蛇语言")
print(jieba.lcut("蟒蛇语言真有趣"))
```

第一行得到 `['中国', '是', '一个', '伟大', '的', '国家']`。后两行可以对照观察“蟒蛇语言”在加入词典前后的边界。领域术语或人名经常需要自定义词。先加入词典，再对原文重新分词，才能得到更新后的结果。

## 6. 用字典计数并按词频排序

设一个词已经出现了三次，第四次遇到时就把旧值加一。第一次遇到时需要从零开始，因此可以对所有词统一写成 `counts[word] = counts.get(word, 0) + 1`。

```python
words = ["刘备", "孔明", "刘备", "曹操", "孔明", "刘备"]
counts = {}
for word in words:
    counts[word] = counts.get(word, 0) + 1

items = list(counts.items())
items.sort(key=lambda pair: pair[1], reverse=True)
print(items[:2])
```

输出 `[('刘备', 3), ('孔明', 2)]`。每个 `pair` 是 `(词, 次数)`，所以排序依据是下标 1。切片 `items[:2]` 在不足两项时返回现有的项。Python 的排序稳定，同频词在这段程序里保持首次出现在文本中的顺序。

<details>
<summary>为什么不直接写 sorted(counts)？</summary>

遍历字典默认取得键，`sorted(counts)` 因而按词本身排序。要展示词和次数，可以对 `counts.items()` 排序，并用 `key` 指定比较每对中的次数。

</details>

## 7. 《三国演义》实例：从原文到词频表

课件先对《三国演义》分词，略去单字符词，再观察高频词。网页示例文件 `sample.txt` 包含两行教学短句，使用课件中的人物称呼，便于手工复算。在本地分析全书时，下载课件提供的 UTF-8 文本并替换文件路径即可。[课件使用的《三国演义》文本](https://python123.io/resources/pye/threekingdoms.txt)

```python
import jieba

with open("sample.txt", encoding="utf-8") as source:
    words = jieba.lcut(source.read())

counts = {}
for word in words:
    if len(word.strip()) < 2:
        continue
    counts[word] = counts.get(word, 0) + 1

ranked = sorted(counts.items(), key=lambda pair: pair[1], reverse=True)
for word, count in ranked[:15]:
    print(f"{word} {count}")
```

在示例文件中，“孔明”和“将军”各出现两次。“将军”可以进入高频词表，只有一次的“诸葛亮”也单列一项。这里统计的是分词结果中的词形。过滤单字符词只是本例的简化规则，如果研究对象含有单字姓名或简称，就需要重新检查这条规则。

## 8. 从词频到人物称呼统计

把“诸葛亮”归入“孔明”、把“玄德”归入“刘备”后再累加，两种写法就会计入同一个键。课件还列出“却说”“将军”等排除词。下面研究的是指定人物，所以用一张别名表同时限定统计对象。表中保留标准称呼自身，否则原文里的“孔明”也会被漏掉。

```python
import jieba

aliases = {
    "诸葛亮": "孔明", "孔明曰": "孔明", "孔明": "孔明",
    "玄德": "刘备", "玄德曰": "刘备", "刘备": "刘备",
    "关公": "关羽", "云长": "关羽", "关羽": "关羽",
    "孟德": "曹操", "曹操": "曹操",
}

with open("sample.txt", encoding="utf-8") as source:
    words = jieba.lcut(source.read())

counts = {}
for word in words:
    name = aliases.get(word)
    if name is not None:
        counts[name] = counts.get(name, 0) + 1

ranked = sorted(counts.items(), key=lambda pair: pair[1], reverse=True)
for name, count in ranked[:10]:
    print(f"{name} {count}")
```

回到上节的词频表，手动加总“诸葛亮”和“孔明”的次数，可以核对程序输出的“孔明 3”。“将军”没有对应的指定人物，因此跳过。课件还尝试把“丞相”归入“曹操”，应用到全书时应抽查上下文，因为官职可能有不同指代。最终的数字表示**按当前分词与别名规则识别到的提及次数**。同一人物在一场对话中被提到多次，就会计数多次。

## 练习题（20道单选题）

### 第1题

已知 `d = {"甲": "北京"}`，哪个表达式得到 `True`？

A. `"北京" in d`

B. `"甲" in d.values()`

C. `"甲" in d`

D. `"北京" in d.keys()`

### 第2题

执行下面的程序会打印什么？

```python
d = {"a": 1}
keys = d.keys()
d["b"] = 2
print(list(keys))
```

A. `['a', 'b']`

B. `['a']`

C. `[1, 2]`

D. `[('a', 1), ('b', 2)]`

### 第3题

设 `d = {}`，执行 `v = d.get("x", 5)` 后，`(v, len(d))` 是什么？

A. `(None, 0)`

B. `(5, 1)`

C. `(0, 5)`

D. `(5, 0)`

### 第4题

需要从字典中删除键 k，并在它存在时取得原值，缺失时取得 0。应使用哪种写法？

A. `d.get(k, 0)`

B. `d.pop(k, 0)`

C. `del d[k]`

D. `d.popitem()`

### 第5题

在 Python 3.7 及以上版本中，下面的程序会输出什么？

```python
d = {"红": 1, "蓝": 2}
d["红"] = 3
print(d.popitem())
```

A. `('红', 1)`

B. `('红', 3)`

C. `('蓝', 2)`

D. `2`

### 第6题

执行 `d = {"a": 1}; d.clear()` 后，哪个表达式为真？

A. `d == {"a": None}`

B. `"a" in d`

C. `len(d) == 1`

D. `d == {}`

### 第7题

表达式 `[n * n for n in range(5) if n % 2]` 的结果是什么？

A. `[1, 9]`

B. `[0, 4, 16]`

C. `[1, 3]`

D. `[0, 1, 4, 9, 16]`

### 第8题

用 `[s.strip() for s in [" a b ", " c"]]` 清理字符串，结果是什么？

A. `['ab', 'c']`

B. `['a b', 'c']`

C. `['a', 'b', 'c']`

D. `[' a b ', ' c']`

### 第9题

已知 `a = [4, 8, 3, 8]` 和 `m = max(a)`，哪个表达式得到所有最大元素的下标？

A. `[x for x in a if x == m]`

B. `[a.index(m)]`

C. `[i for i in range(len(a)) if i == m]`

D. `[i for i in range(len(a)) if a[i] == m]`

### 第10题

表达式 `[(x, y) for x in [1, 2] for y in [3, 4] if x + y == 5]` 返回什么？

A. `[(2, 3), (1, 4)]`

B. `[(1, 3), (2, 4)]`

C. `[(1, 4), (2, 3)]`

D. `[(1, 2), (3, 4)]`

### 第11题

调用 `jieba.lcut(text)` 后，通常可以直接用哪种操作取第一个分词结果（假设文本非空且有分词结果）？

A. `jieba.lcut(text).keys()`

B. `jieba.lcut(text)[0]`

C. `jieba.lcut(text).get(0)`

D. `next(jieba.lcut(text))`

### 第12题

领域词“蟒蛇语言”经常被拆开。使用同一个 jieba 分词器时，哪一组操作可以让词典修改作用于这次分词？

A. 先 add_word，再对原文调用 lcut

B. 先 lcut，再 add_word，直接读取旧列表

C. 仅对原文调用 strip

D. 将词语加入统计结果的键，然后读取旧列表

### 第13题

为什么对没有空格的中文句子调用 `text.split()`，通常无法取得句中各个词语？

A. 它会把每个汉字拆开

B. 它只支持 ASCII 文本

C. 它会自动删除所有汉字

D. 默认分隔依据是空白，句内的词界通常没有空白标记

### 第14题

处理词序列 `["云长", "关公", "云长"]` 时，从空字典开始逐词执行 `d[w] = d.get(w, 0) + 1`。最后 `d["云长"]` 等于多少？

A. 1

B. 2

C. 3

D. 4

### 第15题

在 `sorted(counts.items(), key=lambda p: p[1], reverse=True)` 中，`p[1]` 是什么？

A. 词语的第二个汉字

B. 词语在原文的首次位置

C. 这对键值对中保存的出现次数

D. 排序后的名次

### 第16题

若 `ranked` 只有 3 项，怎样展示现有的最多 10 项且避免下标越界？

A. `for item in ranked[:10]:`

B. `for i in range(10): print(ranked[i])`

C. `print(ranked[10])`

D. `print(ranked[3])`

### 第17题

词表为 `["孔明", "诸葛亮", "将军", "孔明"]`。只统计孔明，把“诸葛亮”也映射为“孔明”，最后的次数是多少？

A. 1

B. 2

C. 4

D. 3

### 第18题

把所有“丞相”都计入“曹操”，可能带来哪种偏差？

A. 排序会把次数转换成字符串

B. get 会自动覆盖同频人物

C. 其他人物的官职称呼可能被错算给曹操

D. 字典无法保存两个汉字的键

### 第19题

文本里有一位人物常被简称为“羽”。对每个词先执行 `if len(word) == 1: continue` 会有什么影响？

A. 这个单字简称的提及可能被漏掉

B. 所有双字人名都会被删除

C. 程序会把羽自动还原为关羽

D. 只会影响标点

### 第20题

若某人统计值为 12，从本章的别名计数程序可以直接得出哪项结论？

A. 他出现在 12 个不同章节

B. 共识别出 12 个映射到该人的词项

C. 他在正文中有 12 段对话

D. 共有 12 种称呼指代他

## 参考答案与解析

**第1题 C**

直接对字典使用 in 会检查键。“甲”是键，“北京”是值。

**第2题 A**

keys 是动态视图，转成列表时 b 已加入字典。

**第3题 D**

缺失键触发默认值 5。get 只读取，空字典的长度仍然是 0。

**第4题 B**

pop 按给定键删除并返回值，第二个实参处理键缺失的情况。

**第5题 C**

更新红对应的值保留原插入位置。蓝是最后插入的键，popitem 返回完整的键值对。

**第6题 D**

clear 原地移除所有键值对，名称 d 仍引用这个已清空的字典。

**第7题 A**

在 0 到 4 中，奇数 1 和 3 的余数为 1，通过筛选后分别平方。

**第8题 B**

strip 清除两端空白，内部空格保留。每个输入字符串对应一个输出元素。

**第9题 D**

遍历原列表的下标，检查对应值是否为 8，再输出通过检查的下标 1 和 3。

**第10题 C**

先固定 x 为 1，只有 y 为 4 时通过。再固定 x 为 2，只有 y 为 3 时通过。

**第11题 B**

lcut 返回列表，可按下标读取。列表本身没有 keys 或 get 方法，也不能直接传给 next。

**第12题 A**

add_word 更新分词器词典，之后执行的分词才会依据新词典选择词界。

**第13题 D**

split 默认寻找空白分隔。中文分词还需结合词典和上下文等信息判断词界。

**第14题 B**

两次遇到云长时分别从 0 加到 1、从 1 加到 2。关公仍使用自己的键。

**第15题 C**

items 逐项给出 (词, 次数)，下标 1 取得次数，reverse=True 使高频项靠前。

**第16题 A**

切片上界可超过列表长度，此时到列表末尾为止。直接访问下标 3 或更大的位置会越界。

**第17题 D**

两个“孔明”和一个“诸葛亮”映射到同一键，“将军”跳过。

**第18题 C**

官职的指代取决于上下文。若另一位人物也被称为丞相，无条件映射就会误计。

**第19题 A**

按长度筛选会跳过每个单字符词，姓名简称和标点都可能满足条件。

**第20题 B**

程序每遇到一个可映射词项就加一，没有按章节、对话或别名种类去重。
