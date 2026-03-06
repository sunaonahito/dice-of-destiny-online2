/**
 * questions.js
 * アンケート問題データ
 * ※ 実際の研究用問題文は後から差し替えてください
 */

const PRE_SURVEY = {
  totalCount: 45,
  groups: [
    {
      id: 'swls',
      label: '人生満足度',
      questions: [
        { id: 'pre_01', text: 'ほとんどの面で、私の人生は私の理想に近い', type: 'likert7' },
        { id: 'pre_02', text: '私の人生の条件は素晴らしい', type: 'likert7' },
        { id: 'pre_03', text: '私は自分の人生に満足している', type: 'likert7' },
        { id: 'pre_04', text: '今まで私は人生において大切なものを手に入れてきた', type: 'likert7' },
        { id: 'pre_05', text: 'もう一度人生をやり直せるとしても、ほとんど何も変えないだろう', type: 'likert7' }
      ]
    },
    {
      id: 'resilience',
      label: '対処能力・レジリエンス',
      questions: [
        { id: 'pre_06', text: '困難な状況に直面したとき、前向きに取り組める', type: 'likert5' },
        { id: 'pre_07', text: '問題が生じても、解決策を見つけることができる', type: 'likert5' },
        { id: 'pre_08', text: 'ストレスを感じるとき、うまく対処できる', type: 'likert5' },
        { id: 'pre_09', text: '悲しいことがあっても、立ち直ることができる', type: 'likert5' },
        { id: 'pre_10', text: '人生の変化に柔軟に適応できる', type: 'likert5' },
        { id: 'pre_11', text: '自分の感情をうまくコントロールできる', type: 'likert5' },
        { id: 'pre_12', text: '困ったときに助けを求めることができる', type: 'likert5' },
        { id: 'pre_13', text: 'つらいことがあっても、そこから学びを得ようとする', type: 'likert5' },
        { id: 'pre_14', text: '将来に対して希望を持っている', type: 'likert5' },
        { id: 'pre_15', text: '自分には価値があると思っている', type: 'likert5' },
        { id: 'pre_16', text: '自分の強みを活かすことができる', type: 'likert5' },
        { id: 'pre_17', text: '周囲の人々との繋がりを感じることができる', type: 'likert5' },
        { id: 'pre_18', text: '困難なことでも、最終的にはうまくいくと信じている', type: 'likert5' },
        { id: 'pre_19', text: '自分の人生をコントロールできると感じる', type: 'likert5' },
        { id: 'pre_20', text: '失敗をしても、諦めずに続けることができる', type: 'likert5' }
      ]
    },
    {
      id: 'ptg',
      label: '心理的成長（PTG）',
      questions: [
        { id: 'pre_21', text: '人生において何が本当に大切かを理解している', type: 'likert5' },
        { id: 'pre_22', text: '日々の小さなことにも感謝できる', type: 'likert5' },
        { id: 'pre_23', text: '自分自身の成長を実感している', type: 'likert5' },
        { id: 'pre_24', text: '人との繋がりをより深く感じるようになっている', type: 'likert5' },
        { id: 'pre_25', text: '新しい可能性に対してオープンである', type: 'likert5' },
        { id: 'pre_26', text: '自分のことをよく理解している', type: 'likert5' },
        { id: 'pre_27', text: '人生の意味や目的を感じることができる', type: 'likert5' },
        { id: 'pre_28', text: '他者に思いやりを持って接することができる', type: 'likert5' },
        { id: 'pre_29', text: '過去の経験が今の自分を形成していると感じる', type: 'likert5' },
        { id: 'pre_30', text: '逆境を通じて、自分が強くなれると感じる', type: 'likert5' },
        { id: 'pre_31', text: '大切な人への感謝の気持ちを伝えている', type: 'likert5' },
        { id: 'pre_32', text: '自分の価値観に従って生きている', type: 'likert5' },
        { id: 'pre_33', text: '今この瞬間を大切にしている', type: 'likert5' },
        { id: 'pre_34', text: '自分の人生に意味を見出している', type: 'likert5' },
        { id: 'pre_35', text: '他者の痛みや苦しみに共感できる', type: 'likert5' },
        { id: 'pre_36', text: '自分が大切にしているものが何かを知っている', type: 'likert5' },
        { id: 'pre_37', text: '人生において本当に重要なことに集中できている', type: 'likert5' },
        { id: 'pre_38', text: '困難な経験が自己成長につながると思う', type: 'likert5' },
        { id: 'pre_39', text: '自分の人生に満足するためには何が必要かを知っている', type: 'likert5' },
        { id: 'pre_40', text: '失うことへの恐れが行動を妨げることがある', type: 'likert5', reversed: true },
        { id: 'pre_41', text: '大切なものを失ったとき、どう対処するか考えたことがある', type: 'likert5' },
        { id: 'pre_42', text: '死や喪失について考えることがある', type: 'likert5' },
        { id: 'pre_43', text: '現在の自分の人生を振り返ることがある', type: 'likert5' },
        { id: 'pre_44', text: '大切な人・ものを当たり前だと感じることがある', type: 'likert5', reversed: true },
        { id: 'pre_45', text: '今の自分の人生を変えたいと思うことがある', type: 'likert5' }
      ]
    }
  ]
};

const POST_SURVEY = {
  totalCount: 53,
  groups: [
    {
      id: 'swls_post',
      label: '人生満足度（体験後）',
      questions: [
        { id: 'post_01', text: 'ほとんどの面で、私の人生は私の理想に近い', type: 'likert7' },
        { id: 'post_02', text: '私の人生の条件は素晴らしい', type: 'likert7' },
        { id: 'post_03', text: '私は自分の人生に満足している', type: 'likert7' },
        { id: 'post_04', text: '今まで私は人生において大切なものを手に入れてきた', type: 'likert7' },
        { id: 'post_05', text: 'もう一度人生をやり直せるとしても、ほとんど何も変えないだろう', type: 'likert7' }
      ]
    },
    {
      id: 'resilience_post',
      label: '対処能力・レジリエンス（体験後）',
      questions: [
        { id: 'post_06', text: '困難な状況に直面したとき、前向きに取り組める', type: 'likert5' },
        { id: 'post_07', text: '問題が生じても、解決策を見つけることができる', type: 'likert5' },
        { id: 'post_08', text: 'ストレスを感じるとき、うまく対処できる', type: 'likert5' },
        { id: 'post_09', text: '悲しいことがあっても、立ち直ることができる', type: 'likert5' },
        { id: 'post_10', text: '人生の変化に柔軟に適応できる', type: 'likert5' },
        { id: 'post_11', text: '自分の感情をうまくコントロールできる', type: 'likert5' },
        { id: 'post_12', text: '困ったときに助けを求めることができる', type: 'likert5' },
        { id: 'post_13', text: 'つらいことがあっても、そこから学びを得ようとする', type: 'likert5' },
        { id: 'post_14', text: '将来に対して希望を持っている', type: 'likert5' },
        { id: 'post_15', text: '自分には価値があると思っている', type: 'likert5' }
      ]
    },
    {
      id: 'ptg_post',
      label: '心理的成長（体験後）',
      questions: [
        { id: 'post_16', text: '人生において何が本当に大切かを理解している', type: 'likert5' },
        { id: 'post_17', text: '日々の小さなことにも感謝できる', type: 'likert5' },
        { id: 'post_18', text: '自分自身の成長を実感している', type: 'likert5' },
        { id: 'post_19', text: '人との繋がりをより深く感じるようになっている', type: 'likert5' },
        { id: 'post_20', text: '新しい可能性に対してオープンである', type: 'likert5' },
        { id: 'post_21', text: '人生の意味や目的を感じることができる', type: 'likert5' },
        { id: 'post_22', text: '今この瞬間を大切にしている', type: 'likert5' },
        { id: 'post_23', text: '大切な人への感謝の気持ちが高まった', type: 'likert5' },
        { id: 'post_24', text: '自分が大切にしているものがより明確になった', type: 'likert5' },
        { id: 'post_25', text: '失うことへの恐れについて、新たな気づきがあった', type: 'likert5' }
      ]
    },
    {
      id: 'experience',
      label: '体験についての振り返り',
      questions: [
        { id: 'post_26', text: 'この体験は、自分にとって意味があった', type: 'likert5' },
        { id: 'post_27', text: 'この体験を通じて、大切なものへの意識が変わった', type: 'likert5' },
        { id: 'post_28', text: 'この体験は感情的に大変だったが、価値があった', type: 'likert5' },
        { id: 'post_29', text: 'カードを書くことで、自分の大切なものを改めて認識できた', type: 'likert5' },
        { id: 'post_30', text: 'カードを失うことで、喪失の感覚を体験できた', type: 'likert5' },
        { id: 'post_31', text: 'この体験を他の人にも勧めたい', type: 'likert5' },
        { id: 'post_32', text: 'この体験の後、日常生活で何かを変えたいと思う', type: 'likert5' },
        { id: 'post_33', text: 'この体験は、人生の有限性について考えるきっかけになった', type: 'likert5' },
        { id: 'post_34', text: '体験の難易度は適切だった', type: 'likert5' },
        { id: 'post_35', text: '体験中、安心して参加できた', type: 'likert5' },
        { id: 'post_36', text: 'ゲームの進行はわかりやすかった', type: 'likert5' },
        { id: 'post_37', text: 'この体験は今後の人生に影響を与えると思う', type: 'likert5' },
        { id: 'post_38', text: 'この体験で最も印象に残ったことを教えてください', type: 'open' },
        { id: 'post_39', text: 'この体験を通じて気づいたことがあれば教えてください', type: 'open' },
        { id: 'post_40', text: '今、最も感謝していることは何ですか？', type: 'open' },
        { id: 'post_41', text: '大切な人に伝えたいことはありますか？', type: 'open' },
        { id: 'post_42', text: 'この体験についての感想をお聞かせください', type: 'open' },
        { id: 'post_43', text: '今後の生活で変えたいと思うことはありますか？', type: 'open' },
        { id: 'post_44', text: '今の自分にとって最も大切なものは何ですか？', type: 'open' },
        { id: 'post_45', text: 'その他、何かお伝えしたいことがあればご記入ください', type: 'open' },
        { id: 'post_46', text: 'この体験を通じて、自分の価値観が明確になった', type: 'likert5' },
        { id: 'post_47', text: '今後、大切な人との時間をより意識して過ごしたい', type: 'likert5' },
        { id: 'post_48', text: '人生において何を優先すべきかがより明確になった', type: 'likert5' },
        { id: 'post_49', text: '体験の後、気持ちの変化を感じる', type: 'likert5' },
        { id: 'post_50', text: 'この体験に参加して良かったと思う', type: 'likert5' },
        { id: 'post_51', text: '体験全体を通じて、精神的な負担を感じた', type: 'likert5', reversed: true },
        { id: 'post_52', text: 'この体験が教育・研究に役立つと思う', type: 'likert5' },
        { id: 'post_53', text: '今後も同様の体験（ワークショップ等）に参加したい', type: 'likert5' }
      ]
    }
  ]
};
