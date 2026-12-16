---
format:
  hugo-md:
    code-fold: false
parent: null
title: Umbral Transforms
deck: 'Going from infinitesimals to finite differences...'
date: '2026-12-16T00:00:00+01:00'
tags: []
execute:
  echo: true
  freeze: auto
jupyter: python3
---
{{< rulesettings.inline >}}
<script id="rule-settings" type="application/json">{{ transform.Unmarshal (.Page.Resources.Get "rule.toml") | jsonify | safeJS }}</script>
<script defer src="./rule.js"></script>
<style>
.inline-svg svg {
    display: block;
    margin: 0 auto;
    max-width: none;
    height: auto;
}
</style>
{{< /rulesettings.inline >}}

As is my usual introduction here, I had an unassuming curiosity the other day which led me down an enticing rabbit hole.
I would like to share the journey and eventually elegant destination, but I feel a bit apprehensive deciding the best way to take *you* there with me.
You see, I like to write these posts assuming minimal background knowledge, but I cannot conceive of an approach without assuming a passing familiarity with a certain few topics: calculus, differential equations, and the Laplace transform.
Which is a shame!

A great deal of beautiful mathematics is fenced behind an intuitive understanding of calculus, which I find rarely prioritized in general math curricula worldwide.
In a context like this, the ubiquity of calculus and its derivative topics (pun intended) in late-school and early-higher-education is a blessing and a curse.
Maybe most students could follow calculus through a symbolic manipulation rule-set, but why take students up to the fence if you can't lift them to see what all the noise on the other side is about?
Is it any wonder most walk away?

If you are in the crowd on the other side of the fence, I will leave some [3Blue1Brown](https://www.youtube.com/@3blue1brown) content here that might serve as "background" for this blogpost.

* ["Essence of Calculus,"](https://www.youtube.com/playlist?list=PLZHQObOWTQDMsr9K-rj53DwVRMYO3t5Yr) and in particular:
  + [Chapter 4: "Visualizing the chain rule and product rule"](https://www.youtube.com/watch?v=YG15m2VwSjA&list=PLZHQObOWTQDMsr9K-rj53DwVRMYO3t5Yr&index=4)
* ["Differential Equations,"](https://www.youtube.com/playlist?list=PLZHQObOWTQDNPOjrT6KVlfJuKtYTftqH6) and in particular:
  + ["But what is a Laplace transform?"](https://www.youtube.com/watch?v=j0wJBEZdwLs&list=PLZHQObOWTQDNPOjrT6KVlfJuKtYTftqH6&index=6)
  + ["Why Laplace transforms are so useful"](https://www.youtube.com/watch?v=FE-hM1kRK4Y&list=PLZHQObOWTQDNPOjrT6KVlfJuKtYTftqH6&index=7)

That being said, this is not *homework*.
I want to share a topic that is ostensibly simpler than the background I list out above.
I would recommend an earnest march down this blogpost and, if necessary, use this list as a reference to jump back to.

## Preface

A couple years ago, a document was shared with me flaunting a curiously playful oxymoron as its title: _discrete_ calculus.
At this point I can't be sure of the exact source, but ["Discrete Calculus" by Brian Hamrick](https://homepages.math.uic.edu/~kauffman/DCalc.pdf) and ["Discrete Calculus" by Daniel Mineev](https://mrmineev.com/articles/discrete-calculus/discrete_calculus.pdf) roughly take the form I recall.
Both of these are delightful, quick reads that I encourage you to explore.
Regardless, I will attempt to provide a comprehensive introduction myself, simply because this is such a fun topic.

But... surely this is nonsense, right?
Limits, derivatives, all the basic concepts rely on some kind of smoothly variable parameter.
You can't define a derivative for functions only defined over the natural numbers!
Or *can* you?

As it turns out, there is a whole universe of calculus without a limit in sight.
The topic takes on many names: discrete calculus, umbral calculus, the calculus of finite differences, et cetera.
Not only is it mathematically sound, but the two universes are intertwined with many beautiful correspondences.

Recently, I was thinking about how far these correspondences really go.
If you do take a cursory look at the texts above, there is no mention of differential equations or transforms (e.g. of the Fourier or Laplace kind).
Do they have "discrete" counterparts?
Can we solve a "discrete" differential equation using a "discrete" Laplace transform?

Okay, enough teasing.
This will be a technical one.
Let's begin!

{{< rulesvg.inline style="rb" >}}
<svg class="world-rule" data-style="{{ .Get "style" }}" role="presentation" style="width: 100%; height: auto; display: block"></svg>
{{< /rulesvg.inline >}}

## The Calculus of Finite Differences

Let's start by defining the universes we will be hopping between.
For the calculus of infinitesimals (CoI), let's limit our focus to functions defined over the real numbers—this is a space with a certain *connectedness*, where we can always find real numbers arbitrarily close to another real number.
For the calculus of finite differences (CoFD), let's consider **sequences** defined over the **natural numbers**.{{% sidenote %}}0 is included in the naturals.{{% /sidenote %}}
We can already note the key difference here: some pairs of natural numbers (namely, consecutive ones) have no natural number in between.
The real numbers permit the smooth variation of values, while the natural numbers do not.
{{< correspondence.inline cols="rcl" left=`
    f(x),\ x \in \mathbb{R}
` right=`
    f_n,\ n \in \mathbb{N}
` >}}
<div style="border:2px solid #000; margin:0.5rem 0; padding:0rem 0rem 0.2rem 0rem">
{{- $left := split (strings.TrimSpace (.Get "left")) "\n" -}}
{{- $right := split (strings.TrimSpace (.Get "right")) "\n" -}}
$$
\begin{array}{ {{ .Get "cols" | default "r@{\\,}c@{\\,}lcr@{\\,}c@{\\,}l" }} }
{{- range $i, $line := $left }}
{{- $line = strings.TrimSpace $line }}
{{- range $j, $part := split $line "&" }}
{{- if $j }}&{{ end }}
\color{#bc0110}{\displaystyle {{ $part }} }
{{- end }} &
\color{#8333ba}{\sim} &
{{- range $j, $part := split (strings.TrimSpace (index $right $i)) "&" }}
{{- if $j }}&{{ end }}
\color{#0a58d4}{\displaystyle {{ $part }} }
{{- end }} \\
{{- end }}
\end{array}
$$
</div>
{{< /correspondence.inline >}}
Let's box any correspondences we spot moving forward, with CoI on the left and CoFD on the right.

There are many concepts in each calculus to go through, so we have to get used to some serious universe hopping.
Extending the <span style="color: #bc0110; font-weight: 500">red</span>/<span style="color: #0a58d4; font-weight: 500">blue</span> color scheme we having going, let's also introduce a <span style="color: #8333ba; font-weight: 500">purple</span> universe to denote something generic and/or applicable to both CoI and CoFD.
We are currently placed in the <span style="color: #8333ba; font-weight: 500">purple</span> universe.
To journey towards CoFD, let's establish the following pathway: a generic introduction to a calculus concept...
{{< rulesvg.inline style="pr" />}}
...followed by a recap of familiar definitions/theorems in infinitesimals...
{{< rulesvg.inline style="rb" />}}
...after which we explore how to reconstruct the concept in finite differences...
{{< rulesvg.inline style="bp" />}}
...and end with a summary that links them together.

Sounds good? Good. Onto derivatives!

### The Derivative

So far, we have established that we are dealing with functions, which have inputs and outputs by definition.
If we consider variables bound to the inputs and outputs ($y = f(x)$ or $y = f_n$), a natural question to ask is how they relate to each other.
Namely, how might $y$ change when we change our input?

{{< rulesvg.inline style="pr" />}}

Consider a function $f$ such that $y=f(x)$.
How does $y$ vary when we change $x$?
{{< svg.inline "assets/dv_coi_func.svg" >}}
<div class="inline-svg" role="img">
  {{- (.Page.Resources.Get (.Get 0)).Content | safeHTML -}}
</div>
{{< /svg.inline >}}

Intuitively, we can see that steeper regions cause faster variation of $y$ and vice versa.
To quantify steepness, we can use the concept of a *gradient* from the equation for a line:

$$
  (y - y_0) = m(x - x_0),\ \text{where}\ m = \frac{y_1 - y_0}{x_1 - x_0}
$$

It seems, however, we need *two* points $(x_0, y_0)$ and $(x_1, y_1)$ to construct a line.
No problem, let's pick another point along our function and construct a so-called "secant" line.

{{< svg.inline "assets/dv_coi_secant.svg" />}}

Now we have a gradient $m$ that... kind of matches our function close to the points?
It isn't quite the gradient at either of the points, though.

We have picked fairly large $\delta y$ and $\delta x$ values, to be fair.
If we shrink these values, the gradient will more closely resemble that at our chosen point of $f(x)$.
We, of course, cannot shrink these values to 0, since that yields the indeterminate expression 0/0 that encapsulates all possible gradients at once!

Instead, we can consider a sequence of points that gets arbitrarily close to our target point—something that is, importantly, permitted by the real numbers.
This sequence of points yields a sequence of secant lines with a corresponding sequence of gradients.
As we settle arbitrarily close to the target point, the secant lines and gradients similarly settle arbitrarily close to a *tangent line* with a, perhaps paradoxical, instantaneous gradient.

{{< svg.inline "assets/dv_coi_tangent.svg" />}}

Although our preceding steps never "reach" this line, we instead say that the tangent line is obtained *in the limit* of our sequence of secant lines.
Similarly, the resulting gradient is obtained in the limit of our secant gradients, and notated as follows:
$$
  \dv{x}f(x) = \lim_{\var{x} \to 0}\frac{f(x + \var{x}) - f(x)}{\var{x}}
$$

We have resulted in a new function, encoding how much $y$ changes as $x$ changes, that we can evaluate at every input of our original function.
Let's see what happens when our input *doesn't* permit smooth changes!

{{< rulesvg.inline style="rb" />}}

Consider a sequence $f$ such that $y=f_n$.
How does $y$ vary when we change $n$?
{{< svg.inline "assets/dv_cofd_seq.svg" />}}

Well, this is quite a different question, right?
If we pick some element of the sequence, there is a *next* element (remember, we didn't have this over the reals!).
To see how $y$ changes as we go from term to term, we can simply take the difference of consecutive terms.

{{< svg.inline "assets/dv_cofd_diff.svg" />}}

Our difference value does give us the change in $y$, but we can't associate it with a single value of our sequence—both the $f_n$ and $f_{n + 1}$ terms contribute equally.
No matter, let's treat it as a separate sequence for now.
Note that this is compatible with the idea of a gradient, since the denominator would be 1.
Thus, we define the **forward difference** operator,
$$
  \newcommand{\fd}{\raise{-0.15em}\style{font-size: 200%}{\Delta}}
  \fd f_n = f_{n + 1} - f_n
$$
yielding a new sequence of *changes* of our original sequence.
A discrete derivative, if you will.
And we got here without a limit in sight!

{{< rulesvg.inline style="bp" />}}

We now have two parallel definitions of a "derivative."
Each attempts to encode a rate of change of a function, each based on how the output varies when changing the input as little as possible.
{{< correspondence.inline left=`
  \dv{x}f(x) &=& \lim_{\var{x} \to 0}\frac{f(x + \var{x}) - f(x)}{\var{x}}
` right=`
  \fd f_n &=& f_{n + 1} - f_n
` />}}
Now, let's flip our expectations.
What if our original function *is* the rate of change?

### The Integral

If we consider our function $f$ to be the derivative of some other function $F$ we don't yet know, how can we obtain it?
Each value of our function encodes a rate of change, and these will eventually add up to result in the *total* change experienced by $F$ over some interval.
In our graphs, this would visually correspond to the signed *area* under our curve.

{{< rulesvg.inline style="pr" />}}

Let's consider the same $f(x)$ as before.
{{< svg.inline "assets/int_coi_area.svg" />}}
We can see the highlighted region under the curve with area $A$, but how do we calculate it?
This is quite a complicated shape—in fact, it can get as complicated as our imagination lets $f(x)$ be!

Let's instead try to break the problem into smaller problems.
Consider splitting our interval into sub-intervals, each with its own section of area.
The shape of the function gets a little less complicated in every smaller sub-interval.
Maybe we can eventually reach a point where the resulting shape is simple?

Let's take the simplest shape we can here: a rectangle.
After a few iterations of interval splitting, we end up with a sequence of rectangles that approximate $A$ quite well.

{{< svg.inline "assets/int_coi_riemann.svg" />}}

Just like we approximated tangent lines with secant lines, we can approximate $A$ with a sum over sub-intervals—a **Riemann sum**.
This sum, of course, does not equal $A$.
However, as we continue splitting intervals and adding more rectangles, we indeed approach $A$ in the limit.

In this limit, we hope to find some new function $F(x)$ that satisfies
$$
  \dv{x}F(x) = f(x)
$$
However, $F$ is only defined by its rate of change; there is nothing anchoring a starting value.
This equation, as a result, has infinitely many solutions.
We can insert any constant offset, thereby keeping relative values unchanged, and this parameterizes the full solution set.
The notation for the integral is as follows:
$$
  \int f(x)\dd{x} = F(x) + C
$$
where $C$ denotes a choice of constant offset for the general solution.
$F(x)$ is referred to as the **antiderivative** of $f(x)$.

{{< rulesvg.inline style="rb" />}}

How does this work in the world of sequences?
Let's consider the same sequence $f_n$ as before.
{{< svg.inline "assets/int_cofd_area.svg" />}}
Look at the shape of the region under $f_n$—it's like a Riemann sum from the get-go!
In fact, this *is* a sequence of rectangles glued together.
It turns out that the discrete analog for the integral is **summation**.
We don't need a limit with sub-intervals for the exact area here, a direct sum over the terms is good enough.
$$
  \sum_{i=0}^{n-1} f_i = F_{n}
$$
Note that when $n=0$, no terms are summed and we obtain $F_0 = 0$.

But... is this really what we're looking for?
What we want is an $F_n$ that satisfies the equation
$$
  \fd F_n = f_n
$$
It turns out that, like with integrals, we do not have a unique solution here either—any constant offset will produce an equally valid $F_n$.
Conceptually, we are given a free choice for what $F_0$ can be.
We therefore introduce the following notation for the **summation operator**:
$$
  \sum f_n = \sum_{i=0}^{n-1} f_i + F_0 = F_{n}
$$
The result is a new sequence $F_n$, defined over the natural numbers, that reflect a running total of the terms of our original sequence $f_n$.
We can refer to $F_n$ as the **antidifference** of $f_n$.

{{< rulesvg.inline style="bp" />}}

We now have two parallel definitions of an integral to complement our derivatives.
Each corresponds to finding the total change carried by many individual changes.
The result is a new function that encodes the total change defined by the original function when interpreted as a rate of change.

{{< correspondence.inline left=`
  \int f(x)\dd{x} &=& F(x) + C
` right=`
  \sum f_n &=& \sum_{i=0}^{n-1} f_i + F_0
` />}}

### The Fundamental Theorem

I am going to come clean here. I have cheated a bit in this explanation so far.

It is quite a groundbreaking fact that derivatives and integrals are inverse of each other.
But I took the liberty of introducing them as inverses to *derive* the integral.
Now, the fundamental theorems look too obvious to even state as a separate theorem.
Suffice it to say that the fundamental theorems are very powerful, general facts, and certainly *not* obvious.
But in the pursuit of understanding CoFD by building on CoI, let's skip the rigorous details, see what form they take, and march onward to the fun stuff.

{{< rulesvg.inline style="pr" />}}

The fundamental theorem of calculus states that
$$
  \int_a^b f(x) \dd{x} = F(b) - F(a)
$$
where $F(x)$ is an anti-derivative of $f(x)$.
Not much more to state here.

{{< rulesvg.inline style="rb" />}}

The fundamental theorem of the calculus of finite differences states that
$$
  \sum_{i=a}^{b-1} f_n = F_b - F_a
$$
where $F_n$ is the antidifference of $f_n$.
This is fairly easy to show using what we know, assuming $a < b$ without loss of generality:
$$
\begin{align}
  \sum_{i=a}^{b-1} f_n &= F_b - F_a \\
  &= F_0 + \sum_{i=0}^{b-1} f_i - F_0 - \sum_{i=0}^{a-1} f_i \\
  &= \sum_{i=0}^{b-1} f_i - \sum_{i=0}^{a-1} f_i \\
  &= \sum_{i=0}^{a-1} f_i + \sum_{i=a}^{b-1} f_i - \sum_{i=0}^{a-1} f_i \\
  &= \sum_{i=a}^{b-1} f_i \\
\end{align}
$$
*Quod erat demonstrandum.*
Again, not much more to state here.

{{< rulesvg.inline style="bp" />}}

Thus, we can see that the derivatives and integrals nicely behave as inverses in both universes.
{{< correspondence.inline left=`
  \int_a^b f(x) \dd{x} &=& F(b) - F(a)
` right=`
  \sum_{i=a}^{b-1} f_n &=& F_b - F_a
` />}}

I will take this moment to highlight that forward differences and summation share another important property with the derivatives and integrals: **linearity**.
The result is the following list of correspondences:
{{< correspondence.inline left=`
  \dv{x}(c \cdot f(x)) &=& c \cdot \dv{x}f(x)
  \dv{x}(f(x) + g(x)) &=& \dv{x}f(x) + \dv{x}g(x)
  \int c \cdot f(x) \dd{x} &=& c \cdot \int f(x) \dd{x}
  \int f(x) + g(x) \dd{x} &=& \int f(x) \dd{x} + \int g(x) \dd{x}
` right=`
  \fd (c \cdot f_n) &=& c \cdot \fd f_n
  \fd (f_n + g_n) &=& \fd f_n + \fd g_n
  \sum (c \cdot f_n) &=& c \cdot \sum f_n
  \sum (f_n + g_n) &=& \sum f_n + \sum g_n
` />}}
Looking pretty good so far!
Now equipped with some tools for algebraic manipulation, let's try our hand at a few tangible functions.

### The Power Rule

Let's start with functions that raise our input to some power.
Thanks to linearity, a rule for *one* power term will generalize to fit any combination of power terms—what we refer to in the business as a **polynomial**.
Let's start with the simplest non-trivial polynomial we can: the identity function.

{{< rulesvg.inline style="pr" />}}

Consider the function $f(x)=x$. What is its derivative?
$$
  \dv{x}x = \lim_{\var{x} \to 0}\frac{x + \var{x} - x}{\var{x}} = \lim_{\var{x} \to 0}1 = 1
$$
It looks like the $\var{x}$ cancelled itself out, and we're left with a gradient of 1 everywhere.
This makes sense, since $f(x)=x$ is a linear function!

What if we try something non-linear? Suppose $f(x)=x^2$.
$$
  \dv{x}x^2 = \lim_{\var{x} \to 0}\frac{(x + \var{x})^2 - x^2}{\var{x}} = \lim_{\var{x} \to 0}\frac{x^2 + 2x\var{x} + \var{x}^2 - x^2}{\var{x}} = \lim_{\var{x} \to 0}2x + \var{x} = 2x
$$
This time, after simplification, we remain with a stray $\delta x$ term.
This term must approach 0 in the limit, so the full expression approaches $2x$.

Let's tackle a general power function $f(x) = x^k$.
We can use the binomial theorem to recover the coefficients after expansion:
$$
\begin{align}
  \dv{x}x^k &= \lim_{\var{x} \to 0}\frac{(x + \var{x})^k - x^k}{\var{x}} \\
  &= \lim_{\var{x} \to 0}\frac{x^k + kx^{k - 1}\var{x} + \frac12k(k-1)x^{k-2}\var{x}^2 + \ldots + \var{x}^k - x^k}{\var{x}} \\
  &= \lim_{\var{x} \to 0} kx^{k - 1} + \frac12k(k-1)x^{k-2}\var{x} + \ldots + \var{x}^{k - 1} \\
  &= kx^{k - 1}
\end{align}
$$
It seems that when we expand $f(x + \var{x})$, the leading term cancels out.
The remaining terms are divided by $\var{x}$, and all but the second term are sent to 0 in the limit.
This is quite neat, since we don't have to deal with all the hairy terms buried in the binomial expansion!

$$
  \dv{x} x^k = kx^{k-1}
$$
Looking at this formula, we can imagine a rule for symbolic manipulation at play:
1. Multiply by the exponent.
2. Subtract 1 from the exponent.

This is often what is taught and is, perhaps, a useful perspective if we wish to invert the process.
If we go looking for an antiderivative, we could surmise the strategy of reversing our symbolic manipulation recipe.
This would mean going in reverse order, doing the opposite at each step:
1. Add 1 to the exponent.
2. Divide by the exponent.

This yields the transformation $x^k \to \frac1{k + 1}x^{k + 1}$. Is this really the antiderivative?

Well, we can always test it by taking a derivative.
$$
  \dv{x}\left(\frac{1}{k + 1}x^{k + 1}\right) = \frac{1}{k + 1}\dv{x}x^{k + 1} = \frac{1}{k + 1}(k + 1)x^k = x^k
$$
It turns out that our strategy works.
$$
  \int x^k \dd{x} = \frac{1}{k + 1} x^{k + 1} + C
$$

Now we can compute derivatives and integrals of any polynomial we like!

{{< rulesvg.inline style="rb" />}}

Let's now consider the identity sequence, $f_n = n$.
Let's see what this sequences and its forward difference looks like:
$$
\begin{align}
  f_n &=
    \phantom{00}\makebox[0pt][r]{0},
    \phantom{00}\makebox[0pt][r]{1},
    \phantom{00}\makebox[0pt][r]{2},
    \phantom{00}\makebox[0pt][r]{3},
    \phantom{00}\makebox[0pt][r]{4},
    \phantom{00}\makebox[0pt][r]{5},
    \phantom{00}\makebox[0pt][r]{6},
    \phantom{00}\makebox[0pt][r]{7},
    \ldots \\
  \fd f_n &= \phantom{0,}
    \phantom{00}\makebox[0pt][r]{1},
    \phantom{00}\makebox[0pt][r]{1},
    \phantom{00}\makebox[0pt][r]{1},
    \phantom{00}\makebox[0pt][r]{1},
    \phantom{00}\makebox[0pt][r]{1},
    \phantom{00}\makebox[0pt][r]{1},
    \phantom{00}\makebox[0pt][r]{1},
    \ldots
\end{align}
$$
Well, this is clearly 1 everywhere, just like in the continuous case.
We can see the forward difference terms clearly, but we can also get here through similar symbolic manipulation:
$$
  \fd f_n = (n + 1) - n = 1
$$
Okay, this example is pretty obvious.
Let's try our hand at the quadratic.

Consider the sequence $f_n = n^2$.
$$
\begin{align}
  f_n &=
    \phantom{00}\makebox[0pt][r]{0},
    \phantom{00}\makebox[0pt][r]{1},
    \phantom{00}\makebox[0pt][r]{4},
    \phantom{00}\makebox[0pt][r]{9},
    \phantom{000}\makebox[0pt][r]{16},
    \phantom{000}\makebox[0pt][r]{25},
    \phantom{000}\makebox[0pt][r]{36},
    \phantom{000}\makebox[0pt][r]{49},
    \ldots \\
  \fd f_n &= \phantom{0,}
    \phantom{00}\makebox[0pt][r]{1},
    \phantom{00}\makebox[0pt][r]{3},
    \phantom{00}\makebox[0pt][r]{5},
    \phantom{000}\makebox[0pt][r]{7},
    \phantom{000}\makebox[0pt][r]{9},
    \phantom{000}\makebox[0pt][r]{11},
    \phantom{000}\makebox[0pt][r]{13},
    \ldots
\end{align}
$$
A forward difference yields a sequence you might recognize: the odd numbers!
We know that odd numbers take the form $2n + 1$, but can we recover this symbolically?
$$
  \fd f_n = (n + 1)^2 - n^2 = n^2 + 2n + 1 - n^2 = 2n + 1
$$
Well, it looks like the forward difference is doing something sensible!
This expression is *almost* the same as its continuous counterpart, but we have a pesky $+1$ terms that doesn't vanish in any limit.
No matter, let's see what happens in the general case.

For some general $f_n = n^k$, we can't exactly write out a concrete sequence of numbers as we have been doing.
Let's try the symbolic approach directly to see where we arrive.
$$
\begin{align}
  \fd f_n &= (n + 1)^k - n^k \\
  &= n^k + kn^{k - 1} + \frac12k(k-1)n^{k - 2} + \frac16k(k-1)(k-2)n^{k-3} + \ldots + 1 - n^k \\
  &= kn^{k - 1} + \frac12k(k-1)n^{k - 2} + \frac16k(k-1)(k-2)n^{k-3} + \ldots + 1 \\
\end{align}
$$
Well, we certainly arrived somewhere, but this is a mess.
There is no limit to get rid of all the binomial jank.
Why is this happening?!

In the naturals, we cannot remove the fundamental step size of 1 between elements.
As such, the forward difference cannot provide any simplifications if we continue writing our polynomials in the usual way.
Notice the binomial coefficients that get generated:
$$
  k,\quad \frac12k(k-1),\quad \frac16k(k-1)(k-2),\quad \ldots
$$
These are themselves polynomials in $k$, and are hinting us towards a more natural representation in this universe.
Suppose we write polynomials not in terms of our usual powers, but in terms of **falling factorials**.
$$
  x^{\underline{k}} = x(x-1)(x-2)\cdots(x-k+1)
$$
Notice how $(x + 1)^{\underline{k}}$ is *almost* the same polynomial?
It contains all the same terms in the product, except $(x - k + 1)$ gets replaced by $(x + 1)$.
This seems promising!

If we expand the falling factorials out, we recover our usual power sums, where the leading term is of the same exponent as in the falling factorial.
This is handy, because we can sum falling factorials of decreasing degree to reconstruct any polynomial we want!
This conversion strategy goes both ways, and it is possible generate a laundry list of such polynomial conversions:
{{< correspondence.inline left=`
  x^1 &=& x^\underline{1}
  x^2 &=& x^\underline{2} + x^\underline{1}
  x^3 &=& x^\underline{3} + 3x^\underline{2} + x^\underline{1}
  x^4 &=& x^\underline{4} + 6x^\underline{3} + 7x^\underline{2} + x^\underline{1}
` right=`
  x^\underline{1} &=& x^1
  x^\underline{2} &=& x^2 - x
  x^\underline{3} &=& x^3 - 3x^2 + 2x
  x^\underline{4} &=& x^4 - 6x^3 + 11x^2 - 6x
` />}}
These coefficients are collectively known as the **Stirling numbers**, where the left sequence contains Stirling numbers of the first kind{{% sidenote %}}[A008275](https://oeis.org/A008275) on OEIS.{{% /sidenote %}} and the right sequence contains Stirling numbers of the second kind.{{% sidenote %}}[A048993](https://oeis.org/A048993) on OEIS.{{% /sidenote %}}

Let's now see what happens when we find the forward difference of a quadratic falling factorial $f_n = n^\underline{2} = n(n-1)$:
$$
\begin{align}
  f_n &=
    \phantom{00}\makebox[0pt][r]{0},
    \phantom{00}\makebox[0pt][r]{0},
    \phantom{00}\makebox[0pt][r]{2},
    \phantom{00}\makebox[0pt][r]{6},
    \phantom{000}\makebox[0pt][r]{12},
    \phantom{000}\makebox[0pt][r]{20},
    \phantom{000}\makebox[0pt][r]{30},
    \phantom{000}\makebox[0pt][r]{42},
    \ldots \\
  \fd f_n &= \phantom{0,}
    \phantom{00}\makebox[0pt][r]{0},
    \phantom{00}\makebox[0pt][r]{2},
    \phantom{00}\makebox[0pt][r]{4},
    \phantom{000}\makebox[0pt][r]{6},
    \phantom{000}\makebox[0pt][r]{8},
    \phantom{000}\makebox[0pt][r]{10},
    \phantom{000}\makebox[0pt][r]{12},
    \ldots
\end{align}
$$
Ah, these are the even numbers!
As before, we know the evens can be written in the form $2n$, but do we retrieve that symbolically?
$$
  \fd f_n = (n + 1)^\underline{2} - n^\underline{2} = (n + 1)n - n(n - 1) = ((n + 1) - (n - 1))n = 2n
$$
We do indeed!
Now, hold on a minute.
We took the derivative of $n^\underline{2}$ and got $2n$?
Hmm...

Let's try the general case $f_n = n^\underline{k}$.
The forward difference yields
$$
\begin{align}
  \fd n^\underline{k} &= (n + 1)^\underline{k} - n^\underline{k} \\
  &= (n+1)n(n-1)\cdots(n-k+2) - n(n-1)\cdots(n-k+2)(n-k+1) \\
  &= (n+1)n^\underline{k - 1} - n^\underline{k - 1}(n-k+1) \\
  &= \left((n + 1) - (n - k + 1)\right)n^\underline{k - 1} \\
  &= kn^\underline{k - 1}
\end{align}
$$
Now, doesn't that look awfully familiar!
In the mathematical lingo, falling factorials are an alternate polynomial **basis**.
It turns out that this is the natural basis for dealing with polynomials in CoFD, and we just saw how much nicer calculus becomes when we employ it!

What about the antidifference?
We might ansatz the transformation $x^\underline{k} \to \frac1{k + 1}x^\underline{k + 1}$ to parallel what we know from CoI.
Let's compute its forward difference to check:
$$
\begin{align}
  \fd \left(\frac1{k + 1} x^\underline{k + 1}\right) &= \frac1{k + 1} \fd x^\underline{k + 1} \\
  &= \frac1{k + 1} (k + 1) x^\underline{k} \\
  &= x^\underline{k}
\end{align}
$$
aaand turns out it was right!
$$
  \sum x^\underline{k} = \frac1{k + 1} x^\underline{k + 1} + F_0
$$

With this, we can take forward differences and summations of any polynomial by, first representing the polynomial in the falling factorial basis (converting via Stirling numbers), applying the usual power rule, and optionally converting back.
Amazing!

{{< rulesvg.inline style="bp" />}}

Let's gather our power rules together:
{{< correspondence.inline left=`
  \dv{x} x^k &=& kx^{k-1}
  \int x^k \dd{x} &=& \frac{1}{k + 1} x^{k + 1} + C
` right=`
  \fd n^\underline{k} &=& kn^\underline{k - 1}
  \sum x^\underline{k} &=& \frac1{k + 1} x^\underline{k + 1} + F_0
` />}}
Isn't that such fun?
To me, the fact that this exact analog exists between CoI and CoFD is simply wonderful.
If the story ended here, I would still feel joy in sharing what I have up to this point alone.
In actuality, this is the part of the story where you finally come ashore, disembarking your ship and stepping onto the soil of CoFD island.
And I, as your tour guide, have *so many* more cool things to show you around here!

### The Product Rule

At times, we will find ourselves presented with functions that comprise products of other functions.
When computing derivatives or integrals of such functions, calculus has a few nice tricks up its sleeve.
It boils down to being precise about how both functions vary together, as a sort of binomial product.
$$
  (f + \var{f}) \cdot (g + \var{g}) = f \cdot g + f \cdot \var{g} + \var{f} \cdot g + \var{f} \cdot \var{g}
$$
{{< svg.inline "assets/prod_binom.svg" />}}

{{< rulesvg.inline style="pr" />}}

Following our visual intuition, what might the derivative of $f(x)g(x)$ look like?
$$
  \dv{x}\left(f(x)g(x)\right) = \lim_{\var{x} \to 0}\frac{f(x + \var{x})g(x + \var{x}) - f(x)g(x)}{\var{x}}
$$
We're in a bit of a tricky position here since $f$ and $g$ are general, but we can use our intuition about secant lines to help us move forward.
Let $\var{f} = f(x + \var{x}) - f(x)$.
We can then obtain the secant gradient as $\fdv{f}{x}$, which, as we discussed before, approaches the tangent gradient $\dv{f}{x}$ in the $\var{x}\to0$ limit.

We can rearrange the above to obtain $f(x + \var{x}) = f(x) + \var{f}$, which we can now use to expand the left term of the limit.
Though this is not rigorous, for brevity let's specify that $\var{f}$ and $\var{g}$ go to 0 in the limit along with $\var{x}$.
$$
\begin{align}
  \ldots &= \lim_{\var{x}, \var{f}, \var{d} \to 0}\frac{(f(x) + \var{f})(g(x) + \var{g}) - f(x)g(x)}{\var{x}} \\
  &= \lim_{\var{x}, \var{f}, \var{d} \to 0}\frac{f(x)g(x) + f(x)\var{g} + \var{f}g(x) + \var{f} \var{g} - f(x)g(x)}{\var{x}} \\
  &= \lim_{\var{x}, \var{f}, \var{d} \to 0} f(x)\fdv{g}{x} + g(x)\fdv{f}{x} + \fdv{f\var{g}}{x} \\
  &= f(x)\left(\dv{x}g(x)\right) + \left(\dv{x}f(x)\right)g(x)
\end{align}
$$
The last step here transforms $\fdv{f}{x}$ and $\fdv{g}{x}$ into their derivative counterparts as the secant lines approach tangent lines in the limit.
We can interpret the final $\fdv{f\var{g}}{x}$ term as one such derivative times another differential, which must ultimately go to 0 in the limit. Cleaning up our notation, we obtain
$$
  \dv{x}f(x)g(x) = f(x)\dv{g(x)}{x} + g(x)\dv{f(x)}{x}
$$

This is a good time to also mention the sister rule of the product rule: integration by parts.
If we consider taking the integral of each side, our equation becomes
$$
\begin{align}
  \int\dv{x}\left(f(x)g(x)\right)\dd{x} &= \int\left(f(x)\dv{x}g(x) + g(x)\dv{x}f(x)\right)\dd{x} \\
  f(x)g(x) &= \int f(x)\dv{x}g(x)\dd{x} + \int g(x)\dv{x}f(x)\dd{x}
\end{align}
$$
This is most often written in a more succinct form where one integral is isolated and the derivative in the integrands are collapsed.
$$
  \int f(x)\dd{g(x)} = f(x)g(x) - \int g(x)\dd{f(x)}
$$
The product rule and integration by parts are, in essence, two sides of the same coin.
We now have a strategy for computing derivatives and integrals for products of general functions.

{{< rulesvg.inline style="rb" />}}

In the realm of finite differences, things are not too dissimilar. Consider the forward difference of a product of sequences $f_ng_n$.
$$
  \fd f_ng_n = f_{n+1}g_{n+1} - f_ng_n
$$
Okay, where do we go from here?
Recall that $\fd f_n = f_{n + 1} - f_n$.
We can rewrite this as $f_{n + 1} = f_n + \fd f_n$, which makes intuitive sense—the next term is defined by the current term plus its difference from the next term.
We can use this expression to expand our forward difference in a very similar manner to the CoI case.
Only, this time, we lose no rigor because all the quantities are exact!
$$
\begin{align}
  &= f_{n+1}g_{n+1} - f_ng_n \\
  &= (f_n + \fd f_n)(g_n + \fd g_n) - f_ng_n \\
  &= f_ng_n + f_n(\fd g_n) + (\fd f_n)g_n + (\fd f_n)(\fd g_n) - f_ng_n \\
  &= f_n(\fd g_n) + (\fd f_n)g_n + (\fd f_n)(\fd g_n)
\end{align}
$$
This time, there is no limit to help rid us of the $(\fd f_n)(\fd g_n)$ term, but we have another trick up our sleeve.
If we factor out either $(\fd f_n)$ or $(\fd g_n)$, we get an expression that better resembles the familiar CoI product rule.
We have a choice of what to factor, and both yield equally valid formulae.
$$
\begin{align}
  &= f_n(\fd g_n) + (\fd f_n)g_n + (\fd f_n)(\fd g_n) &\\
  &= (f_n + \fd f_n)(\fd g_n) + (\fd f_n)g_n &= f_n(\fd g_n) + (\fd f_n)(g_n + \fd g_n) \\
  &= f_{n + 1}\fd g_n + g_n\fd f_n &= f_n\fd g_n + g_{n + 1}\fd f_n
\end{align}
$$

Let's now try our luck at deriving a "summation by parts" formula.
Any of the product rules above would suffice, but I will focus on just the right one here.
Applying the summation operator on both sides yields
$$
\begin{align}
  \sum \fd (f_ng_n) &= \sum \left(f_n\fd g_n + g_{n + 1}\fd f_n\right) \\
  f_ng_n &= \sum(f_n\fd g_n) + \sum(g_{n + 1}\fd f_n)
\end{align}
$$
Finally, we can rearrange to mimic the familiar integration by parts formula.
$$
  \sum(f_n \fd g_n) = f_n g_n - \sum(g_{n+1} \fd f_n)
$$

{{< rulesvg.inline style="bp" />}}

Don't you find this crazy?! I find this crazy.

Such core features of calculus have such exact analogs between the universe of infinitesimals and the universe of finite differences.
{{< correspondence.inline left=`
  \dv{x}f(x)g(x) &=& f(x)\dv{g(x)}{x} + g(x)\dv{f(x)}{x}
  \int f(x)\dd{g(x)} &=& f(x)g(x) - \int g(x)\dd{f(x)}
` right=`
  \fd f_ng_n &=& f_n\fd g_n + g_{n + 1}\fd f_n
  \sum(f_n \fd g_n) &=& f_n g_n - \sum(g_{n+1} \fd f_n)
` />}}
We can start to notice subtle off-by-ones in the CoFD formulae (in this case, the presence of $g_{n+1}$ instead of $g_n$), which otherwise get hidden by limits in the CoI universe.

### The Chain Rule

At other times, we will find ourselves presented with functions that comprise composition of other functions (i.e. functions of the form $f(g(x))$).
Again, calculus has a couple tricks up its sleeve, but alas, this is finally the moment we see a fracture in our near-perfect correspondence.

{{< rulesvg.inline style="pr" />}}

As with the product rule, let's use our intuition to reach the chain rule from first principles.
$$
  \dv{x}f(g(x)) = \lim_{\var{x} \to 0}\frac{f(g(x + \var{x})) - f(g(x))}{\var{x}}
$$
Again, we're a bit stuck dealing with general functions $f$ and $g$.
Let's try and use the same trick as before, expanding the left term using $f(x + \var{x}) = f(x) + \var{f}$.
$$
  \ldots = \lim_{\var{x}, \var{g} \to 0}\frac{f(g(x) + \var{g}) - f(g(x))}{\var{x}}
$$
Hmm...

Let's slow down a bit, and consider what $f(x + \var{x}) = f(x) + \var{f}$ is really saying.
For a small deviation in $x$, we get a corresponding deviation in $f$.
This defines a secant line with gradient $\fdv{f}{x}$.
We are moving $\var{x}$ units along a line with gradient $\fdv{f}{x}$, which brings us to $f(x + \var{x})$ by definition.
All this is to say, we can alternatively interpret the equation as $f(x + \var{x}) = f(x) + \fdv{f}{x}\var{x}$—a step along a secant line.
Looking above, we can now figure out what to do with a step size of $\var{g}$
$$
\begin{align}
  \ldots &= \lim_{\var{x}, \var{g} \to 0}\frac{f(g(x) + \fdv{g}{x}\var{x}) - f(g(x))}{\var{x}} \\
  &= \lim_{\var{x}, \var{g}, \var{f} \to 0}\frac{f(g(x)) + \fdv{f}{g}\fdv{g}{x}\var{x} - f(g(x))}{\var{x}} \\
  &= \lim_{\var{x}, \var{g}, \var{f} \to 0}\fdv{f}{g}\fdv{g}{x} \\
  &= \dv{f(g(x))}{g(x)}\dv{g(x)}{x}
\end{align}
$$
At the end, we substitute back the value passed into the function, since that is where the derivative is evaluated.
Thus, $\var{f} \to \dd{f(g(x))}$ and $\var{g} \to \dd{g(x)}$.

Let's also derive the sister rule of chain rule: integration by substitution.
When integrating the right hand side, we can collapse $g(x)$ into the differential as before.
$$
\begin{align}
  \int\dv{f(g(x))}{g(x)}\dv{g(x)}{x}\dd{x} &= \int\dv{f(g(x))}{g(x)}\dv{g(x)}{x}\dd{x} \\
  &= \int\dv{f(g(x))}{g(x)}\dd{g(x)}
\end{align}
$$
The derivative in the integrand is generally presented as its own function $f$, so applying the substitution $\dv{f(g(x))}{g(x)} \to f(g(x))$ produces the usual integration by substitution formula.
$$
  \int f(g(x))\dv{g(x)}{x}\dd{x} = \int f(g(x))\dd{g(x)}
$$

{{< rulesvg.inline style="rb" />}}

I have foreshadowed that something may go wrong when we try this in the discrete universe.
Let's give it a shot and see how far we can get.
Consider two sequences $f_n$ and $g_n$, and compose them to create a new sequence $f_{g_n}$.

Ah, we immediately have a problem.
$f_n$ only accepts integers $n$ as input.
If $g_n$ ever outputs anything else, our sequence becomes undefined.
Whatever, let's just restrict the range of $g_n$ to always be within the domain of $f_n$.
Let's *now* see how far we can get.

$$
  \fd f_{g_n} = f_{g_{n + 1}} - f_{g_n}
$$
Using the same $f_{n + 1} = f_n + \fd f_n$ equation from before, we can write
$$
  \ldots = f_{g_n + \Delta g_n} - f_{g_n}
$$
But now, we run into another problem, and this one is not so easy to patch.
Because $f$ and $g$ are general, $\Delta g_n$ could be *anything*.
We could jump arbitrarily far across $f_n$!

We didn't encounter this problem with infinitesimals because the limit sent these quantities to 0.
What on earth can we do here?
Maybe the best we can do is find a general expression for $f_{n + k}$ with successive differences added?
$$
\begin{align}
  f_{n + 1} &= f_n + \fd f_n \\
  f_{n + 2} &= f_n + \fd f_n + \fd f_{n + 1} \\
  &\ldots \\
  f_{n + k} &= f_n + \fd f_n + \fd f_{n + 1} + \ldots + \fd f_{n + k - 1} = f_n + \sum_{i = n}^{n + k - 1} \fd f_i
\end{align}
$$
I mean, it's better than nothing, but this is just a restatement of the fundamental theorem.
Of course adding up the small differences from jumping forward 1-by-1 will result in the big difference from jumping forward directly.
If we expand each forward difference, the whole series telescopes!
We can get *a* chain rule out of this, but it's not exactly a useful form for evaluating forward differences or summations.
$$
  \fd f_{g_n} = \sum_{i=g_n}^{g_n+\fd g - 1}\fd f_i = \sum_{i=g_n}^{g_{n + 1} - 1}\fd f_i
$$
Of course, we have to interpret this notation carefully when $\fd g_n$ is non-positive to mean summing backwards.

Okay, let's wrap this one here.
Trust me, finding a "summation by substitution" is even worse.

{{< rulesvg.inline style="bp" />}}

Yuck. What a mess!
{{< correspondence.inline left=`
  \dv{x}f(g(x)) &=& \dv{f(g(x))}{g(x)}\dv{g(x)}{x}
  \int f(g(x))\dv{g(x)}{x}\dd{x} &=& \int f(g(x))\dd{g(x)}
` right=`
  \fd f_{g_n} &=& \sum_{i=g_n}^{g_{n + 1} - 1}\fd f_i
  &—&
` />}}
It seems like there is something about continuity and limits woven into the fabric of chain rule.
And that's totally okay!
No analogy is perfect.
This is, in fact, quite instructive in discerning what matters in each kind of calculus.

When this analogy breaks down—and sometimes, it does—that means smoothness plays an important role in the underlying concepts at play.

### Higher Order Operators

Now that we've gone over all the usual differentiation and integration rules, let's take a moment to talk about what happens when we start applying these operators more than once.

{{< rulesvg.inline style="pr" />}}

What happens if we take the derivative of a derivative?
$$
  \dv{x}\left(\dv{f(x)}{x}\right)
$$

As we've seen, taking one derivative produces a new function.
Let's introduce a more compact notation $f'(x) = \dv{f(x)}{x}$, where the $'$ represents a derivative.
We can then apply the usual limit definition:
$$
  \dv{x} f'(x) = \lim_{\var{x}\to0}\frac{f'(x + \var{x}) - f'(x)}{\var{x}}
$$

Of course, since $f$ is general, we cannot do any further simplification.
However, we do gain all the usual differentiation rules when going from the first derivative to the second.
To make the second application of differentation more obvious, a special notation is introduced:
$$
  \dv{x}\left(\dv{f(x)}{x}\right) = \dv{x}\left(\dv{x} f(x)\right) = \left(\dv{x}\right)^2f(x) = \dv[2]{f(x)}{x}
$$

Here, the exponent denotes the order of the operator, and naturally generalizes to larger orders.

{{< rulesvg.inline style="rb" />}}

So, what happens if we take the forward difference of a forward difference?
$$
  \fd\left(\fd f_n\right)
$$
In this case, we can actually write this in terms of $f_n$!
Let's see what we get:
$$
\begin{align}
  \fd\left(\fd f_n\right) &= \fd\left(f_{n + 1} - f_n\right) \\
  &= \fd f_{n + 1} - \fd f_n \\
  &= \left(f_{n + 2} - f_{n + 1}\right) - \left(f_{n + 1} - f_n\right) \\
  &= f_{n + 2} - 2f_{n + 1} + f_n \\
\end{align}
$$
It turns out that the second forward difference introduces $f_{n + 2}$ into our final expression, and we have a more interesting set of coefficients: (1, -2, 1).

Come to think of it, this *is* a second derivative in a way, isn't it?
If $f_n$ is linear, then the change from going back or forward one step is the same, and the second derivative goes to 0.
If it curves upwards, then $f_{n + 1}$ is lower compared to $f_n$ and $f_{n + 2}$, and the second derivative then becomes positive.
By similar reasoning, a downward-curving $f_n$ would result in a negative second derivative.
This seems to be doing exactly what we intuit the second derivative to be doing, only over discrete sequences!

Again, we can introduce a parallel notation for higher order forward differences in CoFD:
$$
  \fd\left(\fd f_n\right) = \fd^2 f_n
$$
Like in CoI, the exponent denotes the order of the operator.
But in this case, we can actually get expressions of the higher order forward differences in terms of the original sequences $f_n$.
Can you predict what kind of patterns might emerge?

$$
\begin{align}
  \fd^1 f_n &= f_{n + 1} - f_n \\
  \fd^2 f_n &= f_{n + 2} - 2f_{n + 1} + f_n \\
  \fd^3 f_n &= f_{n + 3} - 3f_{n + 2} + 3f_{n + 1} - f_n \\
  \fd^4 f_n &= f_{n + 4} - 4f_{n + 3} + 6f_{n + 2} - 4f_{n + 1} + f_n \\
  \fd^5 f_n &= f_{n + 5} - 5f_{n + 4} + 10f_{n + 3} - 10f_{n + 2} + 5f_{n + 1} - f_n \\
  \ldots
\end{align}
$$
Um. Excuse me? Pascal's triangle?! What are you doing here!
$$
\begin{gather}
  \phantom{0-}1 \\
  \phantom{0-}1 \quad \phantom{0}-1 \\
  \phantom{0-}1 \quad \phantom{0}-2 \quad \phantom{0-}1 \\
  \phantom{0-}1 \quad \phantom{0}-3 \quad \phantom{0-}3 \quad \phantom{0}-1 \\
  \phantom{0-}1 \quad \phantom{0}-4 \quad \phantom{0-}6 \quad \phantom{0}-4 \quad \phantom{0-}1 \\
  \phantom{0-}1 \quad \phantom{0}-5 \quad \phantom{-}10 \quad -10 \quad \phantom{-}5 \quad \phantom{0}-1 \\
  \phantom{0-}1 \quad \phantom{0}-6 \quad \phantom{-}15 \quad -20 \quad \phantom{-}15 \quad \phantom{0}-6 \quad \phantom{0-}1 \\
  \phantom{0-}1 \quad \phantom{0}-7 \quad \phantom{-}21 \quad -35 \quad \phantom{-}35 \quad -21 \quad \phantom{0-}7 \quad \phantom{0}-1
\end{gather}
$$
Well, it's *almost* Pascal's triangle{{% sidenote %}}[A130595](https://oeis.org/A130595) on OEIS.{{% /sidenote %}}---we instead have these lines of negatives every other diagonal as we go down and to the right.
This triangle follows a rule *almost* as simple as Pascal's triangle.
Instead of adding the two entries above, we subtract the left one from the right.
Well, that's exactly what the forward difference operator is doing, isn't it?

It turns out we can always write higher order forward differences in terms of the original sequence, where the coefficients are given by this special variant of Pascal's triangle.

{{< rulesvg.inline style="bp" />}}

You may have noticed that I skipped over integrals in this section.
It turns out the relationship is much more direct, and in my opinion, a bit less interesting.
If you are curious, I encourage you to explore it yourself!

Regardless, we shall wrap up with some new notation for higher order differentiation.

{{< correspondence.inline left=`
  \dv{x}\left(\dv{f(x)}{x}\right) = \dv[2]{f(x)}{x}
  \dv{x}\cdots\dv{x}\left(\dv{f(x)}{x}\right) = \dv[n]{f(x)}{x}
` right=`
  \fd\left(\fd f_n\right) = \fd^2 f_n
  \fd\cdots\fd\left(\fd f_n\right) = \fd^n f_n
` />}}

### Evolution Equations

Many dynamical systems often have their evolution described by equations of functions and their own derivatives.
In such cases, only a select few functions (or maybe none!) satisfy the equation.

You may recall that we already saw hints of this when defining antiderivatives.
We had to find the antiderivative *such that* its derivative resulted in the original function.
Evolution equations are a generalization, where we may include the function itself in the terms!

The goal, then, is to find all the functions that satisfy the equation, or a so-called *general* solution.
Sometimes, we may initialize our solution with a starting condition which then *particularizes* our solution (i.e. selecting one out of the solution set described by the general solution).

Let's see this in action!

{{< rulesvg.inline style="pr" />}}

Let's start with the simplest example that includes a function and it's derivative:
$$
  \dv{f(x)}{x} = f(x)
$$
Can we find all $f(x)$ that satisfy this **differential equation**?

In CoI, we can use the standard integral $\int \frac1x \dd{x} = \ln\abs{x} + C$ with some clever rearrangement to find all the solutions at once.
$$
\begin{align}
  \dv{f(x)}{x} &= f(x) \\
  \frac{1}{f(x)}\dv{f(x)}{x} &= 1 \\
  \int\frac{1}{f(x)}\dv{f(x)}{x}\dd{x} &= \int\dd{x} \\
  \int\frac{1}{f(x)}\dd{f(x)} &= \int\dd{x} \\
  \ln\abs{f(x)} &= x + C \\
  f(x) &= e^{x + C} \\
  f(x) &= Ae^x
\end{align}
$$
Note that a couple of things happen here: we use the integration by substitution formula to go to the 4th line, and both integration constants get absorbed into one in the 5th line.
The standard way to express the general form is $f(x) = Ae^x$, where $A = e^C$ absorbs our choice of integration constant.

Suppose we now specify an initial condition of $f(0) = 1$.
$$
  f(0) = Ae^0 = 1 \quad \implies \quad A = 1
$$
Thus, we result in the solution $f(x) = e^x$ for this particular initial condition.

It seems that the exponential function $e^x$ is quite special in the world of infinitesimals.
$$
  \dv{x}e^x = e^x
$$
In fact, we can derive a more useful general formula for exponential functions using chain rule.
$$
  \dv{x}e^{kx} = \dv{x}(e^{x})^k = k(e^x)^{k-1}\dv{x}e^x = k(e^x)^{k-1}\cdot e^x = k(e^x)^k = ke^{kx}
$$
With this result, we also inadvertently solve all the differential equations of the form $\dv{f(x)}{x} = kf(x)$—we will end up with an exponential function with $k$ as the coefficient in the exponent.

What about a general exponential $a^x$? We can always rewrite this with $e$ in the base using $a=e^{\ln(a)}$.
$$
  \dv{x} a^x = \dv{x} e^{\ln(a) \cdot x} = \ln(a) e^{\ln(a) \cdot x} = \ln(a) a^x
$$
You may notice that this is an alternate form of our previous formula with $a = e^k$.

Somehow, it seems that the base-$e$ exponent or base-$e$ logarithm tends to comes back around.
Some might say that base-$e$ is really the *natural* way to represent functions in CoI.

{{< rulesvg.inline style="rb" />}}

Let's see what the corresponding equation of a sequence and its first derivative looks like in CoFD.
$$
  \fd f_n = f_n
$$
Can we find all $f_n$ that satisfy this **difference equation**?

With some rearragement, this equation takes on an interesting form.
$$
\begin{align}
  f_{n + 1} - f_n &= f_n \\
  f_{n + 1} &= 2f_n
\end{align}
$$
This form may suggest an alternate name for the kind of object we're dealing with here: a **recurrence relation**.

Something recurrence relations allow us to do is simply write out subsequent terms, given enough starting terms.
These starting terms parallel the "initial condition" in differential equations.
Let's see what happens if we set $f_0 = 1$.
$$
\begin{align}
  f_0 &= 1 \\
  f_1 &= 2f_0 = 2 \\
  f_2 &= 2f_1 = 4 \\
  f_3 &= 2f_2 = 8 \\
  f_4 &= 2f_3 = 16 \\
  \ldots
\end{align}
$$
Well, hello powers of 2! This is simply $f_n = 2^n$, right?

Careful!
This is *one* $f_n$ that satisfies our original difference equation.
There may be others, and we should be sure to find all of them.
Consider that we had free choice of $f_0$, after which the remaining terms are fixed by factors of powers of 2.
The general solution looks like $f_n = A\cdot2^n$, for some choice of constant $A$.
Before, we simply found the particular solution associated with $f_0 = 1$.

It seems here that we have encountered a parallel exponential $2^n$ that is fundamental to the world of finite differences.
$$
  \fd 2^n = 2^{n + 1} - 2^n = (2 - 1)2^n = 2^n
$$
What if we similarly try to derive a more general case for $2^{kn}$?
$$
  \fd 2^{kn} = 2^{k(n + 1)} - 2^{kn} = 2^{kn + k} - 2^{kn} = (2^k - 1)2^{kn}
$$
Well, we do end up with a constant $2^k - 1$ in front of our original function, but it's not quite as clean as in the CoI case.
Although the base-2 exponential is special in CoFD, it doesn't appear to have the same effect in the algebra itself.

What if we try our luck with a general exponential $a^n$?
$$
  \fd a^n = a^{n + 1} - a^n = (a - 1)a^n
$$
Wow, this one is actually cleaner than the CoI case!
In fact, you might notice that this is an alternate form of the previous formula with $a = 2^k$.
This also provides a cleaner form to find solutions to difference equations of the form $\fd f_n = kf_n$—they are simply exponential sequences with $k = a - 1$.

In all of these cases, the form of the exponent matters more than the base of the exponential sequence.
We might therefore surmise that although base-2 exponentials are special in CoFD, the natural way to represent functions is with a clean exponent (rather than to force base-2).

{{< rulesvg.inline style="bp" />}}

Evolution equations become complicated quickly, so we've only gone through the simplest example.
The core lesson we gain, however, does apply generally when solving such equations: exponential functions play a fundamental role.
{{< correspondence.inline cols="rcl" left=`
  \dv{f(x)}{x} = f(x) \implies f(x) = Ae^x
` right=`
  \fd f_n = f_n \implies f_n = A2^n
` />}}

To that end, we also picked up some derivative rules for exponential functions in general.
{{< correspondence.inline left=`
  \dv{x}e^{kx} &=& ke^{kx}
  \dv{x} a^x &=& \ln(a) a^x
` right=`
  \fd 2^{kn} &=& (2^k - 1)2^{kn}
  \fd a^n &=& (a - 1)a^n
` />}}
We again notice off-by-ones in CoFD that are otherwise obscured in CoI.
But more interestingly, we find $e^{kx}$ to be the natural form of exponentials for differential equations, while $a^n$ is the natural form for exponentials in difference equations.

### Integral Transforms

So, what happens when evolution equations *do* become a bit more complicated?

Since exponentials seem important, maybe we can guess certain forms of exponential functions as an answer, but I usually find these approaches quite unsatisfying.
A more robust approach is to transform our equation into a space that describes exponentials more naturally.

The tool I'm foreshadowing, of course, is the **Laplace transform**.
A more fundamental intuition is outside the scope of this blogpost, but let's at least observe how it works symbolically.
We'll apply the transform to a second-order differential equation, and then see if we have any luck finding a discrete analog.

{{< rulesvg.inline style="pr" />}}

Let's start with a slight modification to the differential equation we saw earlier: adding on a second derivative to the left-hand side.
$$
  \dv[2]{f(x)}{x} + \dv{f(x)}{x} = f(x)
$$
Great, a more complicated differential equation.
What now?

Let's take a few moments to gain some familiarity with the Laplace transform.
Written out, the transformation is defined as follows.
$$
  \mathcal{L}\{f(x)\}(s) = \int_0^\infty f(x)e^{-sx}\dd{x}
$$
You may notice some odd notation choices, but these are necessary to specify what is going on.
What was once a function of $x$ is now expressed as a function of $s$.
This new variable is housed solitarily atop the right multiplicand of the integrand.
The negative sign in front of $s$ guides our interpretation further: $s$ is the *decay rate* of the exponential.
The integral as a whole, then, quantifies how similar $f(x)$ is to the decaying exponential $e^{-sx}$, assuming it is convergent.{{% sidenote %}}This idea of a product inside an integral being a measure of similarity may be hard to intuit at face value, but it is related to the concept of an [inner product](https://en.wikipedia.org/wiki/Inner_product_space). Under certain well-behaved continuous vector spaces, where individual vectors are themselves functions, an inner product space can be defined exactly as it is here, behaving analogously to the usual dot product in finite-dimensional vector spaces.{{% /sidenote %}}
Zooming out, we can now understand why this is called a *transform*: instead of describing $f$ by its value at each $x$, we instead describe $f$ by its similarity to every exponential decaying at rate $s$.
This is an alternate, yet fully descriptive, representation of our original function!

Let's see what happens when we pass in a simple function into the transform.
$$
\begin{align}
  \mathcal{L}\{e^x\}(s) &= \int_0^\infty e^x \cdot e^{-sx}\dd{x} \\
   &= \int_0^\infty e^{x - sx}\dd{x} \\
   &= \int_0^\infty e^{(1 - s)x}\dd{x} \\
   &= \eval[\frac1{1 - s}e^{(1 - s)x}|_0^\infty \\
   &= \frac1{s - 1}
\end{align}
$$
Turns out the humble exponential gives us a simple reciprocal function in its $s$-representation.
In fact, we can generalize this to any exponential fairly easily:
$$
  \mathcal{L}\{e^{kx}\}(s) = \int_0^\infty e^{kx} \cdot e^{-sx}\dd{x} = \int_0^\infty e^{(k-s)x}\dd{x} = \eval[\frac1{k - s}e^{(k - s)x}|_0^\infty = \frac1{s - k}
$$
Of course, we have to be careful---we have been assuming that the exponential evaluated at $\infty$ goes to 0 because it decays, but this only occurs if $k - s$ is negative.

Now for the fun part.
What happens if we shove a whole derivative into the Laplace transform?
$$
  \mathcal{L}\qty\bigg{\dv{f(x)}{x}}(s) = \int_0^\infty \dv{f(x)}{x} \cdot e^{-sx}\dd{x}
$$
Well, it turns out that integration by parts is our friend!
We already have a derivative inside with an obvious antiderivative, and exponentials are easy to differentiate.
$$
  \ldots = \eval[f(x)e^{-sx}|_0^\infty + s\int_0^\infty f(x)e^{-sx}\dd{x}
$$
Now, hold on a second.
That right term is just the Laplace transform of the original function $f$, with a factor of $s$ out in front.
The left term simplifies into $-f(0)$, giving us a final expression of:
$$
  \ldots = s\mathcal{L}\{f(x)\}(s) - f(0)
$$
Did you see what just happened?
The derivative in $x$-space turned into a multiplication by $s$ in $s$-space.
Does this also work for higher order differentials?

As it turns out, we can chain integration by parts as far down as we like!
$$
\begin{align}
  \mathcal{L}\qty\bigg{\dv[2]{f(x)}{x}}(s) &= \int_0^\infty \dv[2]{f(x)}{x} \cdot e^{-sx}\dd{x} \\
  &= \eval[\dv{f(x)}{x}e^{-sx}|_0^\infty + s\int_0^\infty \dv{f(x)}{x} \cdot e^{-sx}\dd{x} \\
  &= \eval[\dv{f(x)}{x}e^{-sx}|_0^\infty + s\eval[f(x)e^{-sx}|_0^\infty + s^2\int_0^\infty f(x) \cdot e^{-sx}\dd{x} \\
  &= s^2 \mathcal{L}\{f(x)\}(s) - sf(0) - f'(0) \\
\end{align}
$$
I'm re-introducing our more compact notation for derivatives here to make it clear that the derivative is being evaluated at a particular input.
It turns out that this kind of pattern generalizes to higher orders quite nicely.
$$
\begin{align}
  \mathcal{L}\qty\bigg{\dv{f(x)}{x}}(s) &= s \mathcal{L}\{f(x)\}(s) - f(0) \\
  \mathcal{L}\qty\bigg{\dv[2]{f(x)}{x}}(s) &= s^2 \mathcal{L}\{f(x)\}(s) - sf(0) - f'(0) \\
  \mathcal{L}\qty\bigg{\dv[3]{f(x)}{x}}(s) &= s^3 \mathcal{L}\{f(x)\}(s) - s^2f(0) - sf'(0) - f''(0) \\
  \mathcal{L}\qty\bigg{\dv[4]{f(x)}{x}}(s) &= s^4 \mathcal{L}\{f(x)\}(s) - s^3f(0) - s^2f'(0) - sf''(0) - f'''(0) \\
  \ldots
\end{align}
$$
Amazing!
Now equipped with this powerful transform, what happens when we apply it to a differential equation?
Can we turn it into an equation of simple algebra?

Here is the differential equation we started with.
$$
  \dv[2]{f(x)}{x} + \dv{f(x)}{x} = f(x)
$$
The Laplace transform of each side should be equal.
Let's apply our results and find $\mathcal{L}\{f(x)\}(s)$.
Maybe we end up with a quadratic somewhere?
$$
\begin{align}
  \mathcal{L}\qty\Bigg{\dv[2]{f(x)}{x} + \dv{f(x)}{x}}(s) &= \mathcal{L}\qty\Bigg{f(x)}(s) \\
  \mathcal{L}\qty\bigg{\dv[2]{f(x)}{x}}(s) + \mathcal{L}\qty\bigg{\dv{f(x)}{x}}(s) &= \mathcal{L}\{f(x)\}(s) \\
  \left(s^2 \mathcal{L}\{f(x)\}(s) - sf(0) - f'(0)\right) + \left(s \mathcal{L}\{f(x)\}(s) - f(0)\right) &= \mathcal{L}\{f(x)\}(s) \\
\end{align}
$$
Wow, that's a lot of terms!
However, if we start collecting like terms and isolate the Laplace term, we may notice something interesting.
$$
\begin{align}
  (s^2 + s - 1) \mathcal{L}\{f(x)\}(s) &= (1 + s)f(0) + f'(0) \\
  \mathcal{L}\{f(x)\}(s) &= \frac{(1 + s)f(0) + f'(0)}{s^2 + s - 1} \\
\end{align}
$$
Yay, we *do* get a quadratic, but it's in the denominator.
And it doesn't even factor nicely!
Ugh!!

Okay, let's not lose hope.
This quadratic is actually related to the [golden ratio](https://en.wikipedia.org/wiki/Golden_ratio) ($\varphi$) and its negative reciprocal ($\psi$).
We can factor it as $s^2 + s - 1 = (s + \varphi)(s + \psi)$, with $-\varphi$ and $-\phi$ as the roots.
After that, we can apply [partial fraction decomposition](https://en.wikipedia.org/wiki/Partial_fraction_decomposition).
After some hairy algebra, we can rewrite our quadratic reciprocal as a sum of linear reciprocals.
$$
  \mathcal{L}\{f(x)\}(s) = \frac{1}{\varphi - \psi}\left(\frac{(1 - \psi)f(0) + f'(0)}{s - (-\psi)} - \frac{(1 - \varphi)f(0) + f'(0)}{s - (-\varphi)}\right)
$$
Now that we only have terms of the form $\frac{A}{s - k}$, we know what kind of functions have such a Laplace transform!
Let's now invert the transform to go back to $x$-space.
$$
  f(x) = \frac{(1 - \psi)f(0) + f'(0)}{\varphi - \psi}e^{-\psi x} - \frac{(1 - \varphi)f(0) + f'(0)}{\varphi - \psi}e^{-\varphi x}
$$
And we're done!

That was a lot.
I told you these things get complicated quickly!
That being said, we can see that the general solution is in fact comprised of exponential functions.
Interestingly, the form of our answer suggests that the values of our function and its derivative at $x=0$ define a starting condition.
If we plug in $f(0) = 0, f'(0) = 1$, for example, we obtain the corresponding particular solution.
$$
  f(x) = \frac{1}{\varphi - \psi}e^{-\psi x} - \frac{1}{\varphi - \psi}e^{-\varphi x} = \frac{e^{-\psi x} - e^{-\varphi x}}{\varphi - \psi}
$$

As a quick exercise, you can indeed evaluate $f(0)$ and $f'(0)$ to verify that this matches the starting condition!

{{< rulesvg.inline style="rb" />}}

So, we finally arrive at the grand question.
What on earth would all of that look like in the universe of finite difference calculus?
Let's go step by step, using our intuition to convert each part into a discrete counterpart.

First, let's convert the differential equation from before into an analogous forward difference equation.
$$
  \fd^2 f_n + \fd f_n = f_n
$$
As we found out earlier, this is actually a recurrence relation.
Using our handy coefficients, let's rewrite the difference equation only in terms of $f_n$.
$$
  (f_{n + 2} - 2f_{n + 1} + f_n) + (f_{n + 1} - f_n) = f_n
$$
Now, let's isolate $f_{n + 2}$ to obtain a standard form.
$$
\begin{align}
  f_{n + 2} &= -(-2f_{n + 1} + f_n) - (f_{n + 1} - f_n) + f_n \\
  &= 2f_{n + 1} - f_n - f_{n + 1} + f_n + f_n \\
  &= f_{n + 1} + f_n
\end{align}
$$
Hold on.
Isn't this... this is the recurrence relation for the Fibonacci sequence?
What's going on here?!

Okay, okay---it's time to drop the theatrics.
Obviously, I chose these examples on purpose.
I meticulously carved out this path so we would land right onto my big question.
*Can we find a formula for the Fibonacci sequence using a discrete version of the Laplace transform?*

Let's think about the Laplace transform component-by-component.
We want some kind of transformation $\mathcal{Z}$ that transforms our equation into a space where exponentials are described more naturally.
Exponentials must still have continuous variation by some parameter $z$, so this must end up as a continuous function.
$$
  \mathcal{Z}\{f_n\}(z) = ?
$$
The usual Laplace transform uses an integral from 0 to $\infty$, which naturally corresponds to a sum.
$$
  \mathcal{Z}\{f_n\}(z) = \sum_{n=0}^\infty ?
$$
Inside the sum must be a product of our sequence $f_n$ and some exponential.
In CoFD, the natural form of exponential functions is to alter the base, such that the exponent is simplified---in this case, something like $z^n$.
However, the Laplace transform uses a *decaying* exponential, so we should instead use $z^{-n}$.
Putting it all together, we obtain
$$
  \mathcal{Z}\{f_n\}(z) = \sum_{n=0}^\infty f_n z^{-n}
$$

Well well well, if it isn't the [$\mathcal{Z}$-transform](https://en.wikipedia.org/wiki/Z-transform)!
I will concede that my notation was ever-so-slightly suggestive.
But hey!
Not only does this transform already exist, it is also exactly the tool for the job!
Let's see it in action.

As before, let's use our natural exponential as a testing bed.
What kind of expression might we expect on the other end of the transform?
$$
  \mathcal{Z}\{2^n\}(z) = \sum_{n=0}^\infty 2^nz^{-n} = \sum_{n=0}^\infty \left(\frac{2}{z}\right)^n = \frac{1}{1 - \frac{2}{z}} = \frac{z}{z - 2}
$$
Instead of an integral that may diverge, we get an infinite series that may diverge.
Of course, when this does converge, we can find an expression for the full infinite sum.
It seems that this kind of integral transform tends to settle on rational functions!
By similar reasoning, we can extend this to any exponential sequence.
$$
  \mathcal{Z}\{a^n\}(z) = \sum_{n=0}^\infty a^nz^{-n} = \sum_{n=0}^\infty \left(\frac{a}{z}\right)^n = \frac{1}{1 - \frac{a}{z}} = \frac{z}{z - a}
$$

Now, like in CoI, let's see what happens if we shove a forward difference inside the $\mathcal{Z}$-transform.
$$
  \mathcal{Z}\{\fd f_n\}(z) = \mathcal{Z}\{f_{n + 1} - f_n\} = \mathcal{Z}\{f_{n + 1}\}(z) - \mathcal{Z}\{f_n\}(z)
$$
It seems that linearity simply breaks the terms inside the forward difference apart.
The second term is simply the $\mathcal{Z}$-transform of our original function, so let's instead focus on the first term.
$$
  \mathcal{Z}\{f_{n + 1}\}(z) = \sum_{n=0}^\infty f_{n + 1}z^{-n}
$$
How can we make this look more like the $\mathcal{Z}$-transform of $f_n$?
We have to manipulate the index such that $n + 1 \to n$, so if we instead sum from 1 to $\infty$, reducing $n$ by 1 everywhere else should keep the sum exactly the same.
$$
\begin{align}
  \ldots &= \sum_{n=1}^\infty f_{n}z^{-(n - 1)} \\
  &= \sum_{n=1}^\infty f_{n}z^{1 - n}
\end{align}
$$
To keep our sum over all naturals, we can simply reintroduce the 0th term by adding and subtracting it.
$$
\begin{align}
  \ldots &= \sum_{n=1}^\infty f_{n}z^{1 - n} + f_0z - f_0z \\
  &= \sum_{n=0}^\infty f_nz^{1 - n} - zf_0
\end{align}
$$
But... wait a second.
The first term is actually very close to the $\mathcal{Z}$-transform of $f_n$, the only difference is a factor of $z$.
$$
\begin{align}
  \ldots &= z\sum_{n=0}^\infty f_{n}z^{-n} - zf_0 \\
  \mathcal{Z}\{f_{n + 1}\}(z) &= z\mathcal{Z}\{f_n\}(z) - zf_0
\end{align}
$$
Well, would you look at that!
In CoFD, the $\mathcal{Z}$-transform adds a factor of $z$ when we increase our sequence's index by 1.
As we saw earlier, this is implicitly done by the forward differences.
However, it seems that rewriting difference equations as recurrence relations really is the more natural form---we can apply the $\mathcal{Z}$-transform directly to it!

As you might guess, these missing terms in the summation generalize to higher order applications of the $\mathcal{Z}$-transform just like the integration-by-parts terms did for the Laplace transform.
$$
\begin{align}
  \mathcal{Z}\{f_{n + 1}\}(z) &= z\mathcal{Z}\{f_n\}(z) - zf_0 \\
  \mathcal{Z}\{f_{n + 2}\}(z) &= z^2 \mathcal{Z}\{f_n\}(z) - z^2f_0 - zf_1 \\
  \mathcal{Z}\{f_{n + 3}\}(z) &= z^3 \mathcal{Z}\{f_n\}(z) - z^3f_0 - z^2f_1 - zf_2 \\
  \mathcal{Z}\{f_{n + 4}\}(z) &= z^4 \mathcal{Z}\{f_n\}(z) - z^4f_0 - z^3f_1 - z^2f_2 - zf_3 \\
  \ldots
\end{align}
$$
Isn't that correspondence simply wonderful!
I think we're finally ready to tackle the Fibonacci sequence.

Our recurrence relation takes the following form.
$$
  f_{n + 2} = f_{n + 1} + f_n
$$
We can apply the $\mathcal{Z}$-transform to both sides, which should remain equal after the transformation.
Let's use our handy formulae above and isolate $\mathcal{Z}\{f_n\}(z)$ after all the algebra.
$$
\begin{align}
  \mathcal{Z}\qty\Bigg{f_{n + 2}}(z) &= \mathcal{Z}\qty\Bigg{f_{n + 1} + f_n}(z) \\
  \mathcal{Z}\{f_{n + 2}\}(z) &= \mathcal{Z}\{f_{n + 1}\}(s) + \mathcal{Z}\{f_n\}(z) \\
  z^2\mathcal{Z}\{f_n\}(z) - z^2f_0 - zf_1 &= z\mathcal{Z}\{f_n\}(s) - zf_0 + \mathcal{Z}\{f_n\}(z) \\
  (z^2 - z - 1)\mathcal{Z}\{f_n\}(z) &= z^2f_0 - zf_0 + zf_1 \\
  \mathcal{Z}\{f_n\}(z) &= \frac{z^2f_0 - zf_0 + zf_1}{z^2 - z - 1} \\
\end{align}
$$
Now, just like before, we have some hairy [partial fraction decomposition](https://en.wikipedia.org/wiki/Partial_fraction_decomposition) between us and the general solution.
After some algebra, we obtain some terms of a familiar form.
$$
  \mathcal{Z}\{f_n\}(z) = \left(\frac{f_1 - \psi f_0}{\varphi - \psi}\right)\frac{z}{z - \varphi} - \left(\frac{f_1 - \varphi f_0}{\varphi - \psi}\right)\frac{z}{z - \psi}
$$
As before, we know what kind of functions produce $A\frac{z}{z - a}$ terms after a $\mathcal{Z}$-transform.
Transforming back from $z$-space to $n$-space gives us:
$$
  f_n = \left(\frac{f_1 - \psi f_0}{\varphi - \psi}\right)\varphi^n - \left(\frac{f_1 - \varphi f_0}{\varphi - \psi}\right)\psi^n
$$
Lo and behold, our general solution!

Isn't that kind of cool?
We now have a closed-form expression for *any* sequence that satisfies the Fibonacci recurrence relation $f_{n + 2} = f_{n + 1} + f_n$.
The expression above also suggests how we can obtain a particular solution: set values for $f_0$ and $f_1$.
For the famous Fibonacci sequence, we can plug in $f_0 = 0, f_1 = 1$.
$$
  f_n = \frac{1}{\varphi - \psi}\varphi^n - \frac{1}{\varphi - \psi}\psi^n = \frac{\varphi^n - \psi^n}{\varphi - \psi}
$$
Remarkably, we recover [Binet's formula](https://en.wikipedia.org/wiki/Fibonacci_sequence#Closed-form_expression)!

There are countless ways to continue here.
We can recover closed-form expressions for [Lucas numbers](https://en.wikipedia.org/wiki/Lucas_number), or any other [Fibonacci integer sequence](https://en.wikipedia.org/wiki/Generalizations_of_Fibonacci_numbers#Fibonacci_integer_sequences) by plugging in the starting terms to our general solution.
We can even recover closed-form expressions for the [Tribonacci numbers](https://en.wikipedia.org/wiki/Generalizations_of_Fibonacci_numbers#Tribonacci_numbers), the [Tetranacci numbers](https://en.wikipedia.org/wiki/Generalizations_of_Fibonacci_numbers#Tetranacci_numbers), or any sequence summing the $n$ preceding terms, by applying the $\mathcal{Z}$-transform to the new recurrence relation.
Hell, we can solve *any* [linear recurrence with constant coefficients](https://en.wikipedia.org/wiki/Linear_recurrence_with_constant_coefficients) using this method.

But this is a good place to stop today.
Suffice it to say, we truly recover all the power of the Laplace transform in CoI with the $\mathcal{Z}$-transform in CoFD!

{{< rulesvg.inline style="bp" />}}

What a wild ride!
Not only did we find a discrete variant of the Laplace transform,
{{< correspondence.inline left=`
  \mathcal{L}\{f(x)\}(s) &=& \int_0^\infty f(x)e^{-sx}\dd{x}
  \mathcal{L}\{e^x\}(s) &=& \frac1{s - 1}
  \mathcal{L}\{e^{kx}\}(s) &=& \frac1{s - k}
  \mathcal{L}\qty\bigg{\dv{f(x)}{x}}(s) &=& s \mathcal{L}\{f(x)\}(s) - f(0)
` right=`
  \mathcal{Z}\{f_n\}(z) &=& \sum_{n=0}^\infty f_n z^{-n}
  \mathcal{Z}\{2^n\}(z) &=& \frac{z}{z - 2}
  \mathcal{Z}\{a^n\}(z) &=& \frac{z}{z - a}
  \mathcal{Z}\{f_{n + 1}\}(z) &=& z\mathcal{Z}\{f_n\}(z) - zf_0
` />}}
we worked through solving a recurrence relation and re-discovered a closed-form expression for the Fibonacci sequence as a result!
{{< correspondence.inline left=`
  f(x) &=& \dv{f(x)}{x} + \dv[2]{f(x)}{x}
  \mathcal{L}\{f(x)\}(s) &=& \frac{(1 + s)f(0) + f'(0)}{s^2 + s - 1}
  \text{Using:}&\ &f(0) = 0, f'(0) = 1
  f(x) &=& \frac{e^{-\psi x} - e^{-\varphi x}}{\varphi - \psi}
` right=`
  f_n &=& \fd f_n + \fd^2 f_n
  \mathcal{Z}\{f_n\}(z) &=& \frac{(z^2 - z)f_0 + zf_1}{z^2 - z - 1}
  \text{Using:}&\ &f_0 = 0, f_1 = 1
  f_n &=& \frac{\varphi^n - \psi^n}{\varphi - \psi}
` />}}

## Closing Remarks

This was quite a long one, eh?
Give yourself a pat on the back for making it through the whole thing.
I hope you had as much fun along this journey as I did!

For those adventurous enough, there's a mind-blowing landmark between the CoI and CoFD islands: the isthmus of [time-scale calculus](https://en.wikipedia.org/wiki/Time-scale_calculus).
It turns out there is a rigorous unification of these calculi that can be applied to spaces far more exotic than the natural numbers or real numbers.

But that's all from me this time.
I really encourage you to explore the correspondences between CoI or CoFD yourself.
There may be a calculus concept you are wondering about that I have not covered here.
Can you find a corresponding discrete analog?
Maybe you simply want to explore the world of CoFD further, discovering what kind of expressions your favorite number sequences produce.
These explorations really invoke a feeling of inventing new math.
Though we may invariably stumble across well-trodden paths in the forest of knowledge, we can nonetheless cherish the special appreciation our unique paths endow upon the knowledge we find.
