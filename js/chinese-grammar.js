(() => {
  const examples = {
    "4": [
      [
        "既然……就……",
        "既然决定了，就不要放弃。",
        "Jìrán juédìng le, jiù bú yào fàngqì.",
        "Раз уж решил, не отказывайся от своего решения."
      ],
      [
        "即使……也……",
        "即使工作很忙，我也会坚持学习。",
        "Jíshǐ gōngzuò hěn máng, wǒ yě huì jiānchí xuéxí.",
        "Даже если много работы, я продолжу учиться."
      ],
      [
        "只要……就……",
        "只要每天练习，就会有进步。",
        "Zhǐyào měitiān liànxí, jiù huì yǒu jìnbù.",
        "Если заниматься ежедневно, будет прогресс."
      ],
      [
        "无论……都……",
        "无论遇到什么困难，我们都要想办法。",
        "Wúlùn yùdào shénme kùnnan, wǒmen dōu yào xiǎng bànfǎ.",
        "С какими бы трудностями мы ни столкнулись, нужно искать решение."
      ],
      [
        "不仅……而且……",
        "他不仅会说中文，而且懂技术。",
        "Tā bùjǐn huì shuō Zhōngwén, érqiě dǒng jìshù.",
        "Он не только говорит по-китайски, но и разбирается в технике."
      ],
      [
        "与其……不如……",
        "与其担心，不如先采取行动。",
        "Yǔqí dānxīn, bùrú xiān cǎiqǔ xíngdòng.",
        "Вместо того чтобы беспокоиться, лучше начать действовать."
      ]
    ],
    "5": [
      [
        "之所以……是因为……",
        "之所以推迟，是因为条件不具备。",
        "Zhī suǒyǐ tuīchí, shì yīnwèi tiáojiàn bú jùbèi.",
        "Причина переноса — отсутствие необходимых условий."
      ],
      [
        "尽管……仍然……",
        "尽管时间有限，我们仍然需要保证质量。",
        "Jǐnguǎn shíjiān yǒuxiàn, wǒmen réngrán xūyào bǎozhèng zhìliàng.",
        "Несмотря на ограниченное время, мы должны обеспечить качество."
      ],
      [
        "只有……才……",
        "只有明确责任，才能避免误解。",
        "Zhǐyǒu míngquè zérèn, cái néng bìmiǎn wùjiě.",
        "Только определив ответственность, можно избежать недопонимания."
      ],
      [
        "一旦……就……",
        "一旦发现问题，就必须及时处理。",
        "Yídàn fāxiàn wèntí, jiù bìxū jíshí chǔlǐ.",
        "Как только обнаружится проблема, её необходимо своевременно решить."
      ],
      [
        "除非……否则……",
        "除非设备到货，否则无法开始安装。",
        "Chúfēi shèbèi dàohuò, fǒuzé wúfǎ kāishǐ ānzhuāng.",
        "Если оборудование не поступит, начать монтаж невозможно."
      ],
      [
        "随着……",
        "随着经验的积累，他的判断越来越准确。",
        "Suízhe jīngyàn de jīlěi, tā de pànduàn yuèláiyuè zhǔnquè.",
        "По мере накопления опыта его суждения становятся всё точнее."
      ]
    ]
  };

  document.querySelectorAll("[data-grammar-level]").forEach(card => {
    const level = card.dataset.grammarLevel;
    const items = examples[level];

    let index = Math.floor(Math.random() * items.length);

    function render() {
      const [pattern, hanzi, pinyin, translation] = items[index];

      card.querySelector(".eq165-pattern").textContent = pattern;
      card.querySelector(".eq165-hanzi").textContent = hanzi;
      card.querySelector(".eq165-pinyin").textContent = pinyin;
      card.querySelector(".eq165-translation").textContent = translation;
    }

    card.querySelector("button").addEventListener("click", () => {
      index = (index + 1) % items.length;
      render();
    });

    render();
  });
})();
