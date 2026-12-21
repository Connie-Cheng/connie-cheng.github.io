/* Reading list: a sticker map of papers by topic, with search and shared-keyword threads.
   To add a paper: put a row in the right group of S below.
   Row = [title, citation, url, type, "keyword, keyword", extra]
   type: "p" paper (circle) · "b" book (square) · "w" link / tool (diamond)
   extra (optional): {fav:1} for a favorite (black star sticker), {note:"..."} for a reading note (spiral sticker). */
(function(){
'use strict';
const root = document.querySelector('.rl'); if (!root) return;

/* ---------- families: card = the topic's paper note; d = its ink for outlines and filled stickers ---------- */
const F = {
  theory:  {name:'theory & media',    tab:'theory',   card:'#E5482A', ct:'#FFF4EC', l:'#F9D5C7', d:'#E5482A', i:'#8A2A14'},
  ethics:  {name:'ethics & trust',    tab:'ethics',   card:'#F4A6C6', ct:'#5C1636', l:'#FAD6E5', d:'#CF4F86', i:'#7A1F45'},
  mind:    {name:'mind & learning',   tab:'mind',     card:'#D9DD6A', ct:'#33350C', l:'#EEF0B8', d:'#8E961F', i:'#4A4D10'},
  people:  {name:'people & ai',       tab:'people',   card:'#F7CDB9', ct:'#5A2A18', l:'#FBE1D4', d:'#D26A43', i:'#7A3418'},
  seeing:  {name:'seeing & method',   tab:'method',   card:'#B9D8F3', ct:'#173F5E', l:'#DDEBF8', d:'#3A82C4', i:'#1C4A70'},
  machines:{name:'learning machines', tab:'machines', card:'#D5D0F7', ct:'#28267A', l:'#E7E4FB', d:'#3F53C9', i:'#2C2E85'},
  senses:  {name:'many senses',       tab:'senses',   card:'#8CC7A8', ct:'#103B27', l:'#D4EBDE', d:'#2F8A57', i:'#1D5532'},
  sound:   {name:'sound & music',     tab:'sound',    card:'#F2CB6C', ct:'#4A3506', l:'#F8E6B8', d:'#C38C12', i:'#6A4A08'}
};

/* ---------- the list, grouped ---------- */
const S = [
 ['theory','philosophy of technology','Philosophy & Theory of Technology',[
  ["Material Hermeneutics of Digital Technologies in the Age of AI","Galit Wellner","","p","philosophy, embodiment"],
  ["From Metaphor: Bridging Embodiment to Abstraction","","https://pmc.ncbi.nlm.nih.gov/articles/PMC5033247/pdf/nihms795134.pdf","p","metaphor, embodiment, cognition"],
  ["Metaphors We Live By","Lakoff, G. & Johnson, M. (1980).","","b","metaphor, embodiment, cognition",{fav:1}],
  ["Political Theory of the Digital Age: Where Artificial Intelligence Might Take Us","Risse, Mathias. Cambridge University Press, 2023.","","b","politics, philosophy"],
  ["How Will Advanced AI Systems Impact Democracy?","Summerfield, Christopher, ... Mathias Risse, et al. 27 August 2024.","","p","politics, LLMs"]]],
 ['theory','media theory & criticism','Media Theory & Cultural Criticism',[
  ["The Work of Art in the Age of Mechanical Reproduction","Walter Benjamin (1935).","","p","art, philosophy"],
  ["Semiotics and Art History","Bal, Mieke and Norman Bryson. (1991). The Art Bulletin 73, 2 (1991), 174–208.","","p","art, framing"],
  ["Inside the White Cube: The Ideology of the Gallery Space, Expanded Edition","O'Doherty, Brian. (1999). University of California Press, Berkeley, CA.","","b","art, museums"],
  ["Framing: Toward Clarification of a Fractured Paradigm","Entman, Robert M. (1993). Journal of Communication 43, 4 (Dec. 1993), 51–58.","","p","framing"],
  ["Prologue—Framing Public Life: A Bridging Model for Media Research","Reese, Stephen D. (2001). In Framing Public Life: Perspectives on Media and Our Understanding of the Social World, Stephen D. Reese, Oscar H. Gandy, Jr., and August E. Grant (Eds.). Lawrence Erlbaum Associates, Mahwah, NJ, 7–31.","","p","framing, politics"]]],
 ['theory','critical tech studies','Critical AI & Technology Studies',[
  ["Race After Technology","Ruha Benjamin (2019).","","b","bias, ethics"]]],

 ['ethics','research ethics','Ethics & Research Practices',[
  ["‘I’m Categorizing LLM as a Productivity Tool’: Examining Ethics of LLM Use in HCI Research Practices","Proceedings of the ACM on Human-Computer Interaction","","p","ethics, methods, LLMs"]]],
 ['ethics','bias & fairness','Bias & Fairness in AI',[
  ["Measuring Implicit Bias in Explicitly Unbiased Large Language Models","","","p","bias, LLMs"]]],
 ['ethics','algorithm auditing','Algorithmic Accountability & Auditing',[
  ["Everyday Algorithm Auditing: Understanding the Power of Everyday Users in Surfacing Harmful Algorithmic Behavior","","","p","ethics, bias"]]],
 ['ethics','safety & misinformation','AI Safety & Misinformation',[
  ["Slip Through the Chat: Subtle Injection of False Information in LLM Chatbot Conversations Increases False Memory Formation","","","p","misinformation, memory, LLMs"]]],

 ['mind','cognition, learning & memory','Cognition, Learning & Memory',[
  ["Memory and Metamemory Considerations in the Training of Human Beings","Bjork, R.A. (1994). In: J. Metcalfe and A.P. Shimamura, eds. Metacognition: Knowing about knowing. Cambridge, MA: MIT Press, pp. 185–205.","","p","memory, learning"],
  ["Cognitive Load During Problem Solving: Effects on Learning","Sweller, J. (1988). Cognitive Science, 12(2), pp. 257–285.","","p","learning, cognition"],
  ["Cognitive Offloading","Risko, E.F. and Gilbert, S.J. (2016). Trends in Cognitive Sciences, 20(9), pp. 676–688.","","p","cognition, memory"],
  ["External Cognition: How Do Graphical Representations Work?","Scaife, M. and Rogers, Y. (1996). International Journal of Human-Computer Studies, 45(2), pp. 185–213.","","p","cognition, visualization"],
  ["Animation: Can It Facilitate?","Tversky, B., Morrison, J.B. and Betrancourt, M. (2002). International Journal of Human-Computer Studies, 57(4), pp. 247–262.","","p","visualization, learning"],
  ["Attention Span: A Groundbreaking Way to Restore Balance, Happiness and Productivity","Mark, G. (2023). New York: Hanover Square Press.","","b","attention"],
  ["Learning from Museums: Visitor Experiences and the Making of Meaning","Falk, John H. and Lynn D. Dierking. (2000). AltaMira Press, Walnut Creek, CA.","","b","museums, learning"],
  ["Benefits of a Tangible Interface for Collaborative Learning and Interaction","Schneider, Bertrand, Patrick Jermann, Guillaume Zufferey, and Pierre Dillenbourg. (2011). IEEE Transactions on Learning Technologies 4, 3 (2011), 222–232.","","p","tangible, collaboration, learning"]]],
 ['mind','collaboration & awareness','Collaboration & Awareness',[
  ["Grounding in Communication","Clark, H.H. and Brennan, S.E. (1991). In: L.B. Resnick, J.M. Levine and S.D. Teasley, eds. Perspectives on socially shared cognition. Washington, DC: APA, pp. 127–149.","","p","collaboration, cognition"],
  ["A Descriptive Framework of Workspace Awareness for Real-Time Groupware","Gutwin, C. and Greenberg, S. (2002). Computer Supported Cooperative Work (CSCW), 11(3–4), pp. 411–446.","","p","collaboration, attention"],
  ["Toward a Theory of Situation Awareness in Dynamic Systems","Endsley, M.R. (1995). Human Factors, 37(1), pp. 32–64.","","p","attention, cognition"]]],

 ['people','human-centered ai','Human-Centered AI & User Modeling',[
  ["GUMs: Generative User Models for Human-Centered AI","","","p","user models, LLMs",{fav:1}],
  ["CognArtive: Large Language Models for Automating Art Analysis and Decoding Aesthetic Elements","Khadangi et al. (2025)","","p","art, LLMs"],
  ["Enhanced Automated Art Curation Using Supervised Modified CNN for Art Style Classification","Scientific Reports","","p","art, museums, vision"],
  ["Artwork Explanation in Large-scale Vision Language Models","Hayashi et al. (2024)","","p","art, explanation, multimodal"]]],
 ['people','ai design frameworks','AI Design & Conceptual Frameworks',[
  ["Metaphors for Designers Working with AI","TU Delft","https://pure.tudelft.nl/ws/portalfiles/portal/141738414/Metaphors_for_designers_working_with_AI.pdf","p","metaphor, design"],
  ["doi:10.1145/3706598.3714042","ACM Digital Library","https://dl.acm.org/doi/10.1145/3706598.3714042","p","design"],
  ["Developing a Qualitative Coding Analysis of Visual Artwork for Humanities Research","Budzise-Weaver, T. (2016). Digital Humanities Quarterly 10(4).","https://dhq.digitalhumanities.org/vol/10/4/000275/000275.html","p","art, methods"]]],
 ['people','anthropomorphism','AI Anthropomorphism & Social Perception',[
  ["AI Overlords: How we Anthropomorphize the Incorporeal","","","p","anthropomorphism, metaphor"]]],
 ['people','human-ai interaction','Human-AI Interaction & Decision Making',[
  ["A Decision Theoretic Framework for Measuring AI Reliance","","","p","trust"],
  ["Building Machines that Learn and Think with People","","","p","cognition, collaboration"],
  ["Tap&Say: Touch Location-Informed Large Language Model for Multimodal Text Correction on Smartphones","Zhao, M., Huang, M. X., Huang, N. G., Cai, S., Huang, H., Huang, M. G., … & Bi, X. (2025, April). In Proceedings of the 2025 CHI Conference on Human Factors in Computing Systems (pp. 1-17).","","p","interaction, LLMs, multimodal"],
  ["Graphologue: Exploring Large Language Model Responses with Interactive Diagrams","Jiang, P., Rayan, J., Dow, S. P., & Xia, H. (2023, October). In Proceedings of the 36th annual ACM symposium on user interface software and technology (pp. 1-20).","","p","visualization, LLMs, interaction"],
  ["Chatbots and the New World of HCI","ACM Digital Library","https://dl.acm.org/doi/pdf/10.1145/3715336.3735714","p","interaction, LLMs"],
  ["Guidelines for Human-AI Interaction","Amershi, S., Weld, D., Vorvoreanu, M., Fourney, A., Nushi, B., Collisson, P., Suh, J., Iqbal, S., Bennett, P. N., Inkpen, K., Teevan, J., Kikin-Gil, R., and Horvitz, E. (2019). In Proceedings of the 2019 CHI Conference on Human Factors in Computing Systems, CHI '19, page 1–13.","","p","design, trust, interaction"],
  ["Be the Beat: AI-Powered Boombox for Music Suggestion from Freestyle Dance","Chang, E., Chen, Z., Labrune, J., and Coelho, M. (2025). In Proceedings of the Nineteenth International Conference on Tangible, Embedded, and Embodied Interaction, TEI '25.","","p","music, tangible, embodiment"],
  ["Large Language Objects: The Design of Physical AI and Generative Experiences","Coelho, M. and Labrune, J.-B. (2024). Interactions, 31(4):43–48.","","p","tangible, design"],
  ["VBox: AI-Powered Radio for Musical Exploration","Liang, D., Laptiev, A., and Coelho, M. (2024).","https://doi.org/10.1145/3672534","p","music, tangible"],
  ["The Reactable: Tangible and Tabletop Music Performance","Jordà, S. (2010). In CHI '10 Extended Abstracts on Human Factors in Computing Systems, CHI EA '10, page 2989–2994.","","p","music, tangible, collaboration"]]],
 ['people','behavior change','AI for Behavior Change & Persuasive Technology',[
  ["Bloom: Designing for LLM Augmented Behaviour Change Interactions","","","p","design, LLMs"]]],
 ['people','creativity & co-creation','Creativity Support & Co-Creation',[
  ["Quantifying the Creativity Support of Digital Tools with the Creativity Support Index (CSI)","Cherry, E. and Latulipe, C. (2014). In: Proceedings of DIS '14. New York: ACM, pp. 335–344.","","p","creativity, methods"],
  ["Design Principles for Co-Creative Systems","Davis, N., Hsiao, C.-P. and Yew, K.H. (2017). In: Proceedings of ICCC 2017. Stanford, CA: AAAI Press.","","p","creativity, design"],
  ["Co-Creation with AI: Concepts, Tools and Challenges","Gero, J.S., Saunders, R. and Corneli, J. (2020). Knowledge-Based Systems, 194, 105471.","","p","creativity, collaboration"],
  ["Scratch: Programming for All","Resnick, M., Maloney, J., Monroy-Hernández, A., Rusk, N., Eastmond, E., Brennan, K., Millner, A., Rosenbaum, E., Silver, J., Silverman, B. and Kafai, Y. (2009). Communications of the ACM, 52(11), pp. 60–67.","","p","creativity, learning, tools"]]],

 ['seeing','information visualization','Information Visualization',[
  ["A Comparative Study on Fixed Order Event Sequence Visualizations: Gantt, Extended Gantt, and Stringline Charts","","","p","visualization, methods"],
  ["Rethinking the Ranks of Visual Channels","McColeman, C. M., Yang, F., Brady, T. F., & Franconeri, S. (2021). IEEE Transactions on Visualization and Computer Graphics, 28(1), 707-717.","","p","visualization, cognition"],
  ["Reading Between the Pixels: Investigating the Barriers to Visualization Literacy","Nobre, C., Zhu, K., Mörth, E., Pfister, H., & Beyer, J. (2024, May). In Proceedings of the 2024 CHI Conference on Human Factors in Computing Systems (pp. 1-17).","","p","visualization, learning"],
  ["Draco","CHI '14 Extended Abstracts on Human Factors in Computing Systems (2014).","","p","visualization, design"]]],
 ['seeing','research methods & writing','Research Methods & Academic Writing',[
  ["Research Contributions in Human-Computer Interaction","Wobbrock, J. O., & Kientz, J. A. (2016). interactions, 23(3), 38-44.","","p","methods"],
  ["Process and Pitfalls in Writing Information Visualization Research Papers","Munzner, T. (2008). In Information Visualization: Human-Centered Issues and Perspectives (pp. 134-153). Springer Berlin Heidelberg.","","p","methods, visualization"],
  ["Rethinking Thinking Aloud: A Comparison of Three Think-Aloud Protocols","Alhadreti, O. & Mayhew, P. (2018). In Proceedings of the SIGCHI conference on Human factors in computing systems (pp. 44:1–44:12). ACM.","","p","methods"],
  ["A Technique for the Measurement of Attitudes","Likert, R. (1932). Archives of Psychology, (140):1–55.","","p","methods"],
  ["Resolving the 50-Year Debate Around Using and Misusing Likert Scales","Carifio, J. and Perla, R. J. (2008). Medical Education, 42(12):1150–1152.","","p","methods"]]],
 ['seeing','computational notebooks','Computational Notebooks & Data Science Tools',[
  ["How Data Scientists Use Computational Notebooks for Real-Time Collaboration","Wang, A. Y., Mittal, A., Brooks, C., & Oney, S. (2019). Proceedings of the ACM on Human-Computer Interaction, 3(CSCW), 1-30.","","p","collaboration, tools"],
  ["What's Wrong with Computational Notebooks? Pain Points, Needs, and Design Opportunities","Chattopadhyay, S., Prasad, I., Henley, A. Z., Sarma, A., & Barik, T. (2020, April). In Proceedings of the 2020 CHI conference on human factors in computing systems (pp. 1-12).","","p","tools, design"],
  ["Software Engineering for Machine Learning: A Case Study","Amershi, S., Begel, A., Bird, C., DeLine, R., Gall, H., Kamar, E., … & Zimmermann, T. (2019, May). In 2019 IEEE/ACM 41st International Conference on Software Engineering: Software Engineering in Practice (ICSE-SEIP) (pp. 291-300). IEEE.","","p","tools, methods"]]],

 ['machines','ml theory','Machine Learning Theory & Foundations',[
  ["Learning the Bitter Lesson","","https://arxiv.org/pdf/2410.09649","p","theory"],
  ["Unifying Grokking and Double Descent","","https://arxiv.org/pdf/2303.06173","p","theory"],
  ["Generalization in Neural Networks","","https://arxiv.org/pdf/2209.01610","p","theory"],
  ["Textbooks Are All You Need","","https://arxiv.org/pdf/2306.11644","p","LLMs, efficiency"],
  ["Machine Learning 101","argmin (blog)","https://www.argmin.net/p/machine-learning-101","w","theory"],
  ["Overfitting to Theories of Overfitting","argmin (blog)","https://www.argmin.net/p/overfitting-to-theories-of-overfitting","w","theory"],
  ["A Conceptual Pipeline for Machine Learning","","https://arxiv.org/pdf/2207.07528","p","theory, methods"],
  ["Janossy Pooling: Learning Deep Permutation-Invariant Functions for Variable-Size Inputs","","https://arxiv.org/abs/1811.01900","p","representation"]]],
 ['machines','llm training & alignment','LLM Training, Alignment & Efficiency',[
  ["Alignment Faking in Large Language Models","","https://arxiv.org/abs/2412.14093","p","alignment, LLMs",{note:"Read: Section 1 (Introduction), Section 9 (Conclusion)"}],
  ["DeepSeekMath: Pushing the Limits of Mathematical Reasoning in Open Language Models","","https://arxiv.org/abs/2402.03300","p","LLMs",{note:"Read: Section 1 (Introduction), Section 5 (Discussion), Section 6 (Conclusion)"}],
  ["LoRA: Low-Rank Adaptation of Large Language Models","","https://arxiv.org/abs/2106.09685","p","efficiency, LLMs"],
  ["Gated Linear Attention Transformers with Hardware-Efficient Training","","https://arxiv.org/abs/2312.06635","p","efficiency"],
  ["Unintended Impacts of LLM Alignment on Global Representation","","https://arxiv.org/abs/2402.15018","p","alignment, bias"],
  ["A Visual Guide to Quantization","Maarten Grootendorst (newsletter)","https://newsletter.maartengrootendorst.com/p/a-visual-guide-to-quantization","w","efficiency, visualization"],
  ["Scaling Instruction-Finetuned Language Models","","https://arxiv.org/abs/2210.11416","p","alignment, LLMs"]]],
 ['machines','diffusion & flow matching','Diffusion Models & Flow Matching',[
  ["Large Language Diffusion Models","","https://arxiv.org/pdf/2502.09992","p","generative, LLMs"],
  ["Compositional Generative Modeling: A Single Model is Not All You Need","","https://arxiv.org/pdf/2402.01103","p","generative"],
  ["Flow Matching for Generative Modeling","","https://arxiv.org/abs/2210.02747","p","generative"],
  ["Extended Flow Matching: A Method of Conditional Generation with Generalized Continuity Equation","","https://arxiv.org/abs/2402.18839","p","generative"],
  ["Flow Matching Guide and Code","","https://arxiv.org/abs/2412.06264","p","generative"],
  ["Pyramidal Flow Matching for Efficient Video Generative Modeling","","https://arxiv.org/abs/2410.05954","p","generative, efficiency"],
  ["FlowMotion: Target-Predictive Conditional Flow Matching for Jitter-Reduced Text-to-Motion Generation","","https://arxiv.org/abs/2504.01338","p","generative, embodiment"],
  ["MusFlow: Multimodal Music Generation via Conditional Flow Matching","","https://arxiv.org/abs/2504.13535","p","generative, music, multimodal"],
  ["Unraveling the Connections Between Flow Matching and Diffusion Probabilistic Models","","https://arxiv.org/abs/2311.07625","p","generative, theory"],
  ["Exploring Diffusion and Flow Matching Under Generator Matching","","https://arxiv.org/abs/2412.11024","p","generative, theory"],
  ["Fisher Flow Matching for Generative Modeling over Discrete Data","","https://arxiv.org/abs/2405.14664","p","generative"],
  ["Sequence-Augmented SE(3)-Flow Matching for Conditional Protein Structure Generation","","https://arxiv.org/abs/2405.20313","p","generative"],
  ["Flow to Learn: Flow Matching on Neural Network Parameters","","https://arxiv.org/abs/2503.19371","p","generative"]]],
 ['machines','architectures','Neural Network Architectures',[
  ["A ConvNet for the 2020s","","https://arxiv.org/abs/2201.03545","p","vision"],
  ["Inductive Representation Learning on Large Graphs","","https://arxiv.org/abs/1706.02216","p","representation"],
  ["Position: Graph Foundation Models are Already Here","","https://arxiv.org/pdf/2402.02216","p","representation"]]],

 ['senses','vision-language models','Multimodal Models & Vision-Language Systems',[
  ["PaLI: A Jointly-Scaled Multilingual Language-Image Model","","https://arxiv.org/abs/2209.06794","p","multimodal, vision"],
  ["How Far Are We to GPT-4V? Closing the Gap to Commercial Multimodal Models with Open-Source Suites","","https://arxiv.org/pdf/2404.16821","p","multimodal, LLMs"],
  ["SPHINX-X: Scaling Data and Parameters for a Family of Multi-modal Large Language Models","","https://arxiv.org/pdf/2402.05935","p","multimodal, LLMs"],
  ["LLaMA-Adapter: Efficient Fine-tuning of Language Models with Zero-init Attention","","https://arxiv.org/pdf/2303.16199","p","efficiency, multimodal"],
  ["Cobra: Extending Mamba to Multi-Modal Large Language Model for Efficient Inference","","https://arxiv.org/pdf/2403.14520","p","efficiency, multimodal"],
  ["BLIP-2: Bootstrapping Language-Image Pre-training with Frozen Image Encoders and Large Language Models","Li, Junnan, Dongxu Li, Silvio Savarese, and Steven Hoi. (2023). arXiv:2301.12597 [cs.CV]","https://arxiv.org/abs/2301.12597","p","multimodal, vision"],
  ["RegionCLIP: Region-based Language-Image Pretraining","Zhong, Yiwu, Jianwei Yang, Pengchuan Zhang, Chunyuan Li, Noel Codella, Liunian Harold Li, Luowei Zhou, Xiyang Dai, Lu Yuan, Yin Li, and Jianfeng Gao. (2021). arXiv:2112.09106 [cs.CV]","https://arxiv.org/abs/2112.09106","p","multimodal, vision"],
  ["Kosmos-2: Grounding Multimodal Large Language Models to the World","","https://arxiv.org/abs/2306.14824","p","multimodal, embodiment"],
  ["MM1: Methods, Analysis and Insights from Multimodal LLM Pre-training","Springer (2024)","https://link.springer.com/chapter/10.1007/978-3-031-73397-0_18","p","multimodal, LLMs"],
  ["LLaVA-Med: Training a Large Language-and-Vision Assistant for Biomedicine in One Day","","https://arxiv.org/abs/2303.00915v3","p","multimodal, LLMs"],
  ["PaLM-E: An Embodied Multimodal Language Model","","https://arxiv.org/abs/2303.03378","p","multimodal, embodiment"],
  ["GPT-4 Technical Report","OpenAI et al. (2024).","https://arxiv.org/abs/2303.08774","p","LLMs, multimodal"]]],
 ['senses','any-to-any & early fusion','Multimodal Models & Vision-Language Systems',[
  ["Scaling Laws for Generative Mixed-Modal Models","Aghajanyan et al.","https://arxiv.org/abs/2301.03728","p","multimodal, generative"],
  ["Not All Tokens Are What You Need for Pretraining","Lin et al.","https://arxiv.org/abs/2404.07965","p","LLMs, efficiency"],
  ["The Evolution of Multimodal Model Architectures","","https://arxiv.org/abs/2405.17927","p","multimodal"],
  ["ModaVerse: Efficiently Transforming Modalities with LLMs","","https://arxiv.org/abs/2401.06395","p","multimodal, LLMs"],
  ["Spider: Any-to-Many Multimodal LLM","","https://arxiv.org/pdf/2411.09439","p","multimodal, generative"],
  ["NExT-GPT: Any-to-Any Multimodal LLM","","https://arxiv.org/pdf/2309.05519","p","multimodal, generative"],
  ["Learning to Rebalance Multi-Modal Optimization by Adaptively Masking Subnetworks","","https://arxiv.org/pdf/2404.08347","p","multimodal"],
  ["MoMa: Efficient Early-Fusion Pre-training with Mixture of Modality-Aware Experts","(2024)","https://arxiv.org/pdf/2407.21770","p","multimodal, efficiency"],
  ["Chameleon: Mixed-Modal Early-Fusion Foundation Models","","https://arxiv.org/abs/2405.09818","p","multimodal, generative"],
  ["DreamLLM: Synergistic Multimodal Comprehension and Creation","","https://arxiv.org/abs/2309.11499","p","multimodal, generative"]]],
 ['senses','representations','Multimodal Models & Vision-Language Systems',[
  ["An Image is Worth 16x16 Words: Transformers for Image Recognition at Scale","","https://arxiv.org/abs/2010.11929","p","vision, representation"],
  ["Learning Transferable Visual Models From Natural Language Supervision (CLIP)","","https://arxiv.org/pdf/2103.00020","p","vision, representation, multimodal"],
  ["Emerging Properties in Self-Supervised Vision Transformers","","https://arxiv.org/pdf/2104.14294","p","vision, representation"],
  ["DINOv3","Siméoni, Oriane, Huy V. Vo, Maximilian Seitzer, Federico Baldassarre, Maxime Oquab, Cijo Jose, Vasil Khalidov, Marc Szafraniec, Seungeun Yi, Michaël Ramamonjisoa, Francisco Massa, Daniel Haziza, Luca Wehrstedt, Jianyuan Wang, Timothée Darcet, Théo Moutakanni, Leonel Sentana, Claire Roberts, Andrea Vedaldi, Jamie Tolan, John Brandt, Camille Couprie, Julien Mairal, Hervé Jégou, Patrick Labatut, and Piotr Bojanowski. (2025). arXiv:2508.10104 [cs.CV]","https://arxiv.org/abs/2508.10104","p","vision, representation"],
  ["The Platonic Representation Hypothesis","","https://arxiv.org/pdf/2405.07987","p","representation, theory"],
  ["What Makes for Good Views for Contrastive Learning?","","https://arxiv.org/abs/2005.10243","p","representation"],
  ["Understanding the Emergence of Multimodal Representation Alignment","","https://arxiv.org/pdf/2502.16282","p","representation, multimodal"],
  ["Does Equivariance Matter at Scale?","","https://arxiv.org/abs/2410.23179","p","representation, theory"],
  ["Hierarchical Text-Conditional Image Generation with CLIP Latents (DALL-E 2)","Ramesh, A., Dhariwal, P., Nichol, A., Chu, C., and Chen, M. (2022).","https://arxiv.org/abs/2204.06125","p","generative, vision"],
  ["Large-scale Classification of Fine-Art Paintings: Learning The Right Metric on The Right Feature","Saleh, Babak and Ahmed Elgammal. (2015). arXiv preprint arXiv:1505.00855.","https://arxiv.org/abs/1505.00855","p","art, vision"]]],
 ['senses','multimodal interaction','Multimodal Models & Vision-Language Systems',[
  ["Foundations & Trends in Multimodal Machine Learning: Principles, Challenges, and Open Questions","","https://arxiv.org/abs/2209.03430","p","multimodal, theory"],
  ["Ten Myths of Multimodal Interaction","(1999)","https://dl.acm.org/doi/pdf/10.1145/319382.319398","p","interaction, multimodal"],
  ["Multimodal Interaction: A Review","Pattern Recognition Letters","https://www.sciencedirect.com/science/article/pii/S0167865513002584","p","interaction, multimodal"],
  ["A Taxonomy of Multimodal Signals","","https://www.journals.uchicago.edu/doi/epdf/10.1086/431246","p","multimodal, theory"],
  ["Does My Multimodal Model Learn Cross-Modal Interactions? It's Harder to Tell Than You Might Think!","EMNLP 2020","https://aclanthology.org/2020.emnlp-main.62/","p","multimodal, methods"],
  ["Quantifying & Modeling Multimodal Interactions: An Information Decomposition Framework","","https://arxiv.org/abs/2302.12247","p","multimodal, theory"]]],

 ['sound','generative audio','Audio & Music Generation',[
  ["MusicLM: Generating Music from Text","Agostinelli, A., Denk, T. I., Borsos, Z., Engel, J., Verzetti, M., Caillon, A., Huang, Q., Jansen, A., Roberts, A., Tagliasacchi, M., Sharifi, M., Zeghidour, N., and Frank, C. (2023).","https://arxiv.org/abs/2301.11325","p","music, generative"],
  ["Jukebox: A Generative Model for Music","Dhariwal, P., Jun, H., Payne, C., Kim, J. W., Radford, A., Sutskever, I., and Knight, J. (2020). arXiv:2005.00341.","https://arxiv.org/abs/2005.00341","p","music, generative"],
  ["AudioLDM: Text-to-Audio Generation with Latent Diffusion Models","Liu, H., Chen, Z., Yuan, Y., Mei, X., Liu, X., Mandic, D., Wang, W., and Plumbley, M. D. (2023).","https://arxiv.org/abs/2301.12503","p","sound, generative"],
  ["Stable Audio Open","Evans, Z., Parker, J. D., Carr, C., Zukowski, Z., Taylor, J., and Pons, J. (2024).","https://arxiv.org/abs/2407.14358","p","sound, generative"],
  ["AudioCLIP: Extending CLIP to Image, Text and Audio","Guzhov, A., Raue, F., Hees, J., and Dengel, A. (2021).","https://arxiv.org/abs/2106.13043","p","sound, multimodal"],
  ["PAGURI: A User Experience Study of Creative Interaction with Text-to-Music Models","Ronchini, F., Comanducci, L., Perego, G., and Antonacci, F. (2024).","https://arxiv.org/abs/2407.04333","p","music, creativity, methods"],
  ["Auditory Scene Analysis: The Perceptual Organization of Sound","Bregman, A. S. (1990). MIT Press.","","b","sound, cognition"]]],
 ['sound','tools for sound','Audio & Music Generation',[
  ["Magenta: Music and Art Generation with Machine Intelligence","Google Brain Team. (2016).","https://magenta.tensorflow.org/","w","music, creativity, tools"],
  ["Interactive Music with Tone.js","Mann, Y. (2014).","","w","music, tools"],
  ["Ableton Link: Synchronizing Musical Beat, Tempo, and Phase","Ableton. (2016).","https://www.ableton.com/link/","w","music, tools, collaboration"],
  ["pydub: Manipulate Audio with a Simple Python API","jiaaro. (2011).","https://github.com/jiaaro/pydub","w","sound, tools"],
  ["AudioWorklet: Running Audio Processing Code on the Web Audio API","W3C Web Audio Working Group. (2018).","https://webaudio.github.io/web-audio-api/#AudioWorklet","w","sound, tools"],
  ["Tonn API Documentation","RoEx Audio. (2024).","https://tonn.roexaudio.com/","w","music, tools"]]]
];

/* ---------- flatten ---------- */
const P = [], SUBS = [], KW = new Map();
const yearOf = (c,u) => { let m = c.match(/\b(1[89]\d\d|20[0-2]\d)\b/); if (m) return m[1];
  m = u.match(/arxiv\.org\/(?:abs|pdf)\/(\d\d)(\d\d)\./); return m ? '20'+m[1] : ''; };
S.forEach((s,si) => {
  const sub = {i:si, fam:s[0], label:s[1], full:s[2], items:[]}; SUBS.push(sub);
  s[3].forEach(it => {
    const x = it[5] || {};
    const p = {n:P.length+1, title:it[0], cite:it[1]||'', url:it[2]||'', type:it[3]||'p',
      kws:(it[4]||'').split(',').map(k=>k.trim()).filter(Boolean), fav:!!x.fav, note:x.note||'', sub, fam:s[0]};
    p.year = yearOf(p.cite, p.url);
    p.hay = [p.title,p.cite,p.kws.join(' '),sub.full,sub.label,F[p.fam].name,p.note,p.year].join(' ').toLowerCase();
    p.kws.forEach(k => { if (!KW.has(k)) KW.set(k,[]); KW.get(k).push(p); });
    P.push(p); sub.items.push(p);
  });
});
const N = P.length;

/* ---------- helpers ---------- */
const $ = (s,el=root) => el.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const pad3 = n => String(n).padStart(3,'0');
let seed = 11; const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const STAR = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.5l2.2 5.6 6 .5-4.6 3.9 1.4 5.9L10 14.3l-5 3.1 1.4-5.9L1.8 7.6l6-.5z"/></svg>';
const shapeCls = p => 's-' + (p.fav ? 'f' : p.note ? 'n' : p.type);
const famVars = k => { const f = F[k]; return `--l:${f.l};--d:${f.d};--i:${f.i}`; };
const stickerVars = p => famVars(p.fam);
// the paper's sticker: an outline at rest, filled with its topic's colour when selected
const mk = p => `<i class="mk ${shapeCls(p)}" style="${stickerVars(p)}" aria-hidden="true">${p.fav ? STAR : ''}</i>`;
// on the map a title stops at its colon ("DeepSeekMath: Pushing the Limits..." -> "DeepSeekMath")
const short = t => { const c = t.indexOf(': '); return c >= 10 ? t.slice(0, c) : t; };

/* ---------- layout: drawn like a hand-made mind map ----------
   One path runs through the eight topics in reading order (left to right, then back). Each topic sends
   thin branches up and down from its card, the way the reference mind map does; each branch ends at a
   sub-topic, and that sub-topic's papers are listed beside it, one line each, so the map can be read
   when zoomed in and still shows its shape from far out. Seeded, so it is the same on every visit. */
const ORDER = ['theory','mind','people','seeing','ethics','machines','senses','sound'];
// which side a topic's first sub-topics branch to (the rest go to the other side)
const FAN = {theory:'u', mind:'d', people:'u', seeing:'d', ethics:'d', machines:'u', senses:'d', sound:'u'};
// shapes are circles {x,y,r} or boxes {x,y,hw,hh}; true when a (moved by ox,oy) comes within g of b
function clash(a, ox, oy, b, g){
  const x = a.x + ox, y = a.y + oy;
  if (a.hw && b.hw) return Math.abs(x - b.x) < a.hw + b.hw + g && Math.abs(y - b.y) < a.hh + b.hh + g;
  if (a.hw || b.hw){ const c = a.hw ? b : {x, y, r:a.r}, bx = a.hw ? {x, y, hw:a.hw, hh:a.hh} : b, cx = a.hw ? b.x : x, cy = a.hw ? b.y : y;
    return Math.hypot(Math.max(Math.abs(cx - bx.x) - bx.hw, 0), Math.max(Math.abs(cy - bx.y) - bx.hh, 0)) < c.r + g; }
  return Math.hypot(x - b.x, y - b.y) < a.r + b.r + g;
}
const hitAny = (shapes, ox, oy, placed, g) => shapes.some(a => placed.some(b => clash(a, ox, oy, b, g)));
const BW = 300, RH = 19;                // a paper's line: width and height
const ZF = 1.8, ZP = 1.4;               // room for topic cards / sub-topic pills growing when zoomed out

const FAM = {};
ORDER.forEach(k => {
  const f = F[k], vhw = (f.name.length*10.2 + 78)/2, vhh = 21;
  const subs = SUBS.filter(s => s.fam === k);
  subs.forEach((s,j) => s.letter = 'abcdefgh'[j]);
  const half = Math.ceil(subs.length/2), first = FAN[k] === 'u' ? -1 : 1;
  const its = subs.map((s,j) => ({s, sg:j < half ? first : -first, lw:s.label.length*7.2 + 46}));
  const shapes = [{x:0, y:0, hw:vhw*ZF + 6, hh:vhh*ZF + 6}];
  [-1, 1].forEach(sg => {
    const row = its.filter(it => it.sg === sg);
    const colW = it => Math.max(it.lw*ZP, BW) + 28, total = row.reduce((a,it) => a + colW(it), 0);
    let x = -total/2;
    row.forEach((it,j) => { const w = colW(it), cx = x + w/2; x += w;
      const arc = Math.abs(cx)*.07 + (j % 2 ? 16 : 0);     // outer sub-topics sit a little further out
      it.px = cx; it.py = sg*(vhh + 64 + arc); it.ex = cx; it.ey = it.py - sg*12;
      const n = it.s.items.length, bh = n*RH, b0 = it.py + sg*(12*ZP + 9), top = sg > 0 ? b0 : b0 - bh;
      it.s.items.forEach((p,i) => { p.lx = cx - BW/2; p.ly = top + i*RH + RH/2; });
      shapes.push({x:cx, y:it.py, hw:it.lw/2*ZP + 4, hh:12*ZP + 4}, {x:cx, y:top + bh/2, hw:BW/2 + 6, hh:bh/2 + 6});
    });
  });
  FAM[k] = {k, vhw, vhh, its, shapes};
});

// place the topics one after another along the path, each as close to the last as it fits:
// row one left to right, then row two right to left (as high as it can sit below row one)
const placed = [];
const put = (G, x, y) => { G.x = x; G.y = y; G.shapes.forEach(s => placed.push(Object.assign({}, s, {x:s.x + x, y:s.y + y}))); };
const wave = i => i % 3 === 1 ? 18 : i % 3 === 2 ? -14 : 0;
ORDER.slice(0, 4).forEach((k, i) => {
  const G = FAM[k], y = wave(i); let x = i ? FAM[ORDER[i-1]].x + 150 : 0;
  while (hitAny(G.shapes, x, y, placed, 24)) x += 8;
  put(G, x, y);
});
{
  const row1 = placed.length, lo = FAM[ORDER[0]].x - 400;
  for (let Y = 200; Y < 4000; Y += 10){
    placed.length = row1; let ok = true;
    ORDER.slice(4).forEach((k, j) => {
      if (!ok) return;
      const G = FAM[k], y = Y + wave(j + 1); let x = j ? FAM[ORDER[3 + j]].x - 150 : FAM[ORDER[3]].x;
      while (hitAny(G.shapes, x, y, placed, 36) && x > lo) x -= 8;
      if (x <= lo) ok = false; else put(G, x, y);
    });
    if (ok) break;
  }
}

// global positions
let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
placed.forEach(s => { const hw = s.hw || s.r, hh = s.hh || s.r;
  minX = Math.min(minX, s.x - hw); maxX = Math.max(maxX, s.x + hw); minY = Math.min(minY, s.y - hh); maxY = Math.max(maxY, s.y + hh); });
minX -= 190; maxX += 90; minY -= 20; maxY += 20;          // room for the path's tails and its turn
const M = 40, OX = M - minX, OY = M - minY;
const W = Math.round(maxX - minX + 2*M), H = Math.round(maxY - minY + 2*M);
const nodes = [], famNode = {};
ORDER.forEach(k => {
  const G = FAM[k]; G.x += OX; G.y += OY;
  famNode[k] = {kind:'fam', k, x:Math.round(G.x), y:Math.round(G.y), vhw:G.vhw, vhh:G.vhh}; nodes.push(famNode[k]);
  G.its.forEach(it => {
    ['ex','px'].forEach(q => it[q] += G.x); ['ey','py'].forEach(q => it[q] += G.y);
    it.s.node = {kind:'sub', s:it.s, x:Math.round(it.px), y:Math.round(it.py)}; nodes.push(it.s.node);
    it.s.items.forEach(p => { p.rx = Math.round(p.lx + G.x); p.node = {kind:'p', p, x:p.rx + 9, y:Math.round(p.ly + G.y), parent:it.s.node}; nodes.push(p.node); });
  });
  const ps = G.shapes;
  G.box = [Math.min(...ps.map(s => s.x - (s.hw || s.r))) + G.x, Math.min(...ps.map(s => s.y - (s.hh || s.r))) + G.y,
           Math.max(...ps.map(s => s.x + (s.hw || s.r))) + G.x, Math.max(...ps.map(s => s.y + (s.hh || s.r))) + G.y];
});

/* ---------- map ---------- */
const vp = $('.rl-map'), world = document.createElement('div');
world.className = 'rl-world'; world.style.width = W+'px'; world.style.height = H+'px';
const f1 = v => Math.round(v);
let spine = '', branches = '', html = '';
// the path: through every topic in order, bowing a little between them, turning once at the right
{
  const A = ORDER.map(k => famNode[k]), pts = [];
  pts.push({x:A[0].x - FAM[ORDER[0]].vhw - 150, y:A[0].y - 40}, {x:A[0].x - FAM[ORDER[0]].vhw - 50, y:A[0].y - 4});
  A.forEach((a, i) => {
    pts.push(a);
    const b = A[i+1]; if (!b) return;
    if (i === 3){ const r = Math.max(FAM[ORDER[3]].box[2], FAM[ORDER[4]].box[2]) + 40;
      pts.push({x:r - 30, y:a.y + (b.y - a.y)*.12}, {x:r, y:(a.y + b.y)/2}, {x:r - 30, y:b.y - (b.y - a.y)*.12}); return; }
    const mx = (a.x + b.x)/2, my = (a.y + b.y)/2, dx = b.x - a.x, dy = b.y - a.y, s = i % 2 ? .04 : -.04;
    pts.push({x:mx - dy*s, y:my + dx*s});
  });
  const L = A[A.length-1], Lw = FAM[ORDER[7]].vhw;
  pts.push({x:L.x - Lw - 50, y:L.y + 6}, {x:L.x - Lw - 150, y:L.y + 34});
  for (let i = 0; i < pts.length - 1; i++){
    const p0 = pts[i-1] || pts[i], p1 = pts[i], p2 = pts[i+1], p3 = pts[i+2] || p2;
    spine += `${i ? '' : `M${f1(p1.x)} ${f1(p1.y)}`}C${f1(p1.x + (p2.x-p0.x)/6)} ${f1(p1.y + (p2.y-p0.y)/6)} ${f1(p2.x - (p3.x-p1.x)/6)} ${f1(p2.y - (p3.y-p1.y)/6)} ${f1(p2.x)} ${f1(p2.y)}`;
  }
  const s0 = pts[0], e0 = pts[pts.length-1];
  html += `<span class="rl-dot" style="left:${f1(s0.x)}px;top:${f1(s0.y)}px"></span><p class="rl-end" style="left:${f1(s0.x)}px;top:${f1(s0.y)}px">start here</p>`;
  html += `<span class="rl-dot" style="left:${f1(e0.x)}px;top:${f1(e0.y)}px"></span><p class="rl-end" style="left:${f1(e0.x)}px;top:${f1(e0.y)}px">more next year &#9734;</p>`;
}
const bez = (a,b,c,d,t) => { const u = 1 - t; return u*u*u*a + 3*u*u*t*b + 3*u*t*t*c + t*t*t*d; };
ORDER.forEach((k,fi) => {
  const G = FAM[k], fn = famNode[k], f = F[k];
  G.its.forEach(it => {
    // every branch on one side leaves the same point on the card, then fans out (a broom)
    const ox = fn.x, oy = fn.y + it.sg*G.vhh, d = Math.abs(it.ey - oy)*.55, sg = it.sg;
    branches += `<path d="M${ox} ${oy}C${ox} ${f1(oy + sg*d)} ${f1(it.ex)} ${f1(it.ey - sg*d)} ${f1(it.ex)} ${f1(it.ey)}"/>`;
    html += `<span class="rl-letter" style="left:${f1(bez(ox,ox,it.ex,it.ex,.78))}px;top:${f1(bez(oy,oy + sg*d,it.ey - sg*d,it.ey,.78))}px">${it.s.letter}</span>`;
    html += `<button type="button" class="rl-sub" data-sub="${it.s.i}" style="left:${f1(it.px)}px;top:${f1(it.py)}px;${famVars(k)}">${esc(it.s.label)}<i>${it.s.items.length}</i></button>`;
  });
  html += `<button type="button" class="rl-fam" data-fam="${k}" data-i="${fi}" style="left:${fn.x}px;top:${fn.y}px;--card:${f.card};--ct:${f.ct};--d:${f.d};--r:${fi % 2 ? 1.4 : -1.4}deg"><i>${String(fi+1).padStart(2,'0')}</i><b>${esc(f.name)}</b><span>${P.filter(p=>p.fam===k).length}</span></button>`;
});
P.forEach(p => { html += `<button type="button" class="rl-st" data-id="${p.n}" style="left:${p.rx}px;top:${p.node.y}px;width:${BW}px;${stickerVars(p)}" aria-label="${esc(p.title)}">${mk(p)}<span class="t">${esc(short(p.title))}</span><span class="y">${p.year}</span></button>`; });
world.innerHTML =
  `<svg class="rl-lines" width="${W}" height="${H}" aria-hidden="true"><path class="spine" d="${spine}"/><g class="br">${branches}</g></svg>` +
  html;
vp.appendChild(world);
const tip = document.createElement('div'); tip.className = 'rl-tip'; tip.hidden = true; vp.appendChild(tip);
const stEl = {}; world.querySelectorAll('.rl-st').forEach(b => stEl[b.dataset.id] = b);

/* ---------- pan + zoom ---------- */
let k = 1, tx = 0, ty = 0;
const KMIN = .22, KMAX = 2.2;
function apply(ease){
  world.classList.toggle('ease', !!ease);
  world.style.transform = `translate(${tx}px,${ty}px) scale(${k})`;
  let g = 32*k; while (g < 16) g *= 2; while (g > 40) g /= 2;
  vp.style.backgroundSize = `${g}px ${g}px`; vp.style.backgroundPosition = `${tx}px ${ty}px`;
  vp.style.setProperty('--inv', Math.min(ZP, Math.max(1, 1/k)).toFixed(3));
  vp.style.setProperty('--invf', Math.min(ZF, Math.max(1, 1/k)).toFixed(3));
}
function fitBox(x0,y0,x1,y1,ease,kmax=1.1){
  const w = vp.clientWidth, h = vp.clientHeight, top = 40;
  k = Math.max(KMIN, Math.min(kmax, Math.min(w/(x1-x0), (h-top)/(y1-y0))));
  tx = w/2 - (x0+x1)/2*k; ty = top + (h-top)/2 - (y0+y1)/2*k; apply(ease);
}
// Navigation: the overview, or one family at a time (tabs, the page bar's arrows, or the arrow keys)
let cur = -1;
function fitAll(ease){ cur = -1; fitBox(M*.5, M*.3, W - M*.5, H - M*.3, ease, 1); navState(); }
function focusFam(i, ease = true){
  cur = (i + ORDER.length) % ORDER.length; const b = FAM[ORDER[cur]].box;
  if (root.dataset.view === 'map') fitBox(b[0] - 50, b[1] - 40, b[2] + 50, b[3] + 40, ease, 1.05);
  else { const c = sheets.querySelector(`.rl-card[data-fam="${ORDER[cur]}"]`);
    if (c && getComputedStyle(sheets).overflowY === 'auto') sheets.scrollTo({top:c.offsetTop - 48, behavior:'smooth'});
    else if (c) c.scrollIntoView({block:'start', behavior:'smooth'}); }
  navState();
}
const tabs = $('.rl-tabs'), where = $('.rl-where');
tabs.innerHTML = ORDER.map((k,i) => `<button type="button" data-i="${i}" style="--card:${F[k].card};--ct:${F[k].ct};--d:${F[k].d}" title="${esc(F[k].name)}">${esc(F[k].tab)}</button>`).join('');
function navState(){
  tabs.querySelectorAll('button').forEach((b,i) => b.setAttribute('aria-current', i === cur ? 'true' : 'false'));
  where.textContent = cur < 0 ? 'overview · 8 topics' : `${String(cur + 1).padStart(2,'0')} / 08 · ${F[ORDER[cur]].name}`;
}
tabs.addEventListener('click', e => { const b = e.target.closest('button'); if (b) focusFam(+b.dataset.i); });
$('.rl-prev').addEventListener('click', () => focusFam(cur < 0 ? ORDER.length - 1 : cur - 1));
$('.rl-next').addEventListener('click', () => focusFam(cur + 1));
$('.rl-all').addEventListener('click', () => { if (root.dataset.view !== 'map') setView('map'); fitAll(true); });
function zoomAt(f, cx, cy){ const nk = Math.max(KMIN, Math.min(KMAX, k*f)); tx = cx - (cx - tx)*nk/k; ty = cy - (cy - ty)*nk/k; k = nk; apply(); }
function centerOn(x, y, minK){ if (minK && k < minK) k = minK; tx = vp.clientWidth/2 - x*k; ty = vp.clientHeight/2 + 20 - y*k; apply(true); }

const ptrs = new Map(); let drag = null, moved = false, pinch = null;
vp.addEventListener('pointerdown', e => {
  if (e.button !== 0 && e.pointerType === 'mouse') return;
  ptrs.set(e.pointerId, {x:e.clientX, y:e.clientY});
  if (ptrs.size === 1){ drag = {x:e.clientX, y:e.clientY, tx, ty}; moved = false; }
  if (ptrs.size === 2){ const [a,b] = [...ptrs.values()]; pinch = {d:Math.hypot(a.x-b.x, a.y-b.y), k}; }
});
vp.addEventListener('pointermove', e => {
  if (!ptrs.has(e.pointerId)) return;
  ptrs.set(e.pointerId, {x:e.clientX, y:e.clientY});
  if (pinch && ptrs.size === 2){
    const [a,b] = [...ptrs.values()], r = vp.getBoundingClientRect();
    zoomAt(pinch.k * Math.hypot(a.x-b.x, a.y-b.y) / pinch.d / k, (a.x+b.x)/2 - r.left, (a.y+b.y)/2 - r.top); moved = true; return;
  }
  if (!drag) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (!moved && Math.hypot(dx,dy) > 5){ moved = true; vp.classList.add('grabbing'); vp.setPointerCapture(e.pointerId); tip.hidden = true; }
  if (moved){ tx = drag.tx + dx; ty = drag.ty + dy; apply(); }
});
const up = e => { ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch = null; if (!ptrs.size){ drag = null; vp.classList.remove('grabbing'); } };
vp.addEventListener('pointerup', up); vp.addEventListener('pointercancel', up);
vp.addEventListener('click', e => { if (moved){ e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
vp.addEventListener('wheel', e => {
  if (root.dataset.view !== 'map') return;
  e.preventDefault();
  const r = vp.getBoundingClientRect();
  if (e.ctrlKey || e.metaKey) zoomAt(Math.exp(-e.deltaY * .008), e.clientX - r.left, e.clientY - r.top);
  else { tx -= e.deltaX; ty -= e.deltaY; apply(); }
}, {passive:false});
$('.rl-zin').addEventListener('click', () => zoomAt(1.3, vp.clientWidth/2, vp.clientHeight/2));
$('.rl-zout').addEventListener('click', () => zoomAt(1/1.3, vp.clientWidth/2, vp.clientHeight/2));

/* hover label */
world.addEventListener('pointerover', e => {
  const b = e.target.closest('.rl-st'); if (!b || drag && moved) return;
  const p = P[b.dataset.id - 1], t = b.querySelector('.t');
  if (k > .8 && short(p.title) === p.title && t.scrollWidth <= t.clientWidth) return;
  tip.innerHTML = `<b>${p.year || 'N° ' + pad3(p.n)}</b> ${esc(p.title)}`;
  tip.style.left = ((p.rx + BW/2)*k + tx) + 'px'; tip.style.top = ((p.node.y - RH/2)*k + ty - 6) + 'px'; tip.hidden = false;
});
world.addEventListener('pointerout', e => { if (e.target.closest('.rl-st')) tip.hidden = true; });
world.addEventListener('focusin', e => { const b = e.target.closest('.rl-st'); if (b) b.dispatchEvent(new PointerEvent('pointerover', {bubbles:true})); });
world.addEventListener('focusout', () => { tip.hidden = true; });

/* ---------- sheet view: the same list as translucent sticker sheets ---------- */
const sheets = $('.rl-sheets');
sheets.innerHTML = '<div class="rl-sheets-in">' + ORDER.map((k,i) => {
  const f = F[k], subs = SUBS.filter(s => s.fam === k);
  return `<section class="rl-card" data-fam="${k}" style="--l:${f.l};--d:${f.d};--i:${f.i};--card:${f.card};--ct:${f.ct}">
    <h3><span><i>${String(i+1).padStart(2,'0')}</i>${esc(f.name)}</span><i>${P.filter(p=>p.fam===k).length}</i></h3>
    ${subs.map(s => `<div class="rl-grp" data-sub="${s.i}"><p class="rl-gl">${s.letter} &middot; ${esc(s.label)}</p>
      ${s.items.map(p => `<button type="button" class="rl-row" data-id="${p.n}">${mk(p)}<span class="n">${pad3(p.n)}</span><span class="t">${esc(p.title)}</span><span class="y">${p.year}</span></button>`).join('')}
    </div>`).join('')}
  </section>`;
}).join('') + '</div>';
const rowEl = {}; sheets.querySelectorAll('.rl-row').forEach(b => rowEl[b.dataset.id] = b);

/* ---------- views ---------- */
const viewBtns = root.querySelectorAll('[data-view-btn]');
function setView(v){
  root.dataset.view = v;
  viewBtns.forEach(b => b.setAttribute('aria-pressed', b.dataset.viewBtn === v));
  sheets.hidden = v !== 'map' ? false : true;
  if (v === 'map') requestAnimationFrame(() => { if (!fitted){ fitted = true; if (cur < 0) fitAll(); else focusFam(cur, false); } });
  navState();
}
let fitted = false;
viewBtns.forEach(b => b.addEventListener('click', () => setView(b.dataset.viewBtn)));

/* ---------- keywords + legend ---------- */
const PALETTE = Object.values(F);
const kwSorted = [...KW.entries()].sort((a,b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));
$('.rl-kws').innerHTML = kwSorted.map(([kw,ps],i) => { const f = PALETTE[i % PALETTE.length];
  return `<button type="button" class="rl-kw${i >= 16 ? ' xtra' : ''}" data-kw="${esc(kw)}" style="--l:${f.l};--i:${f.i};--r:${((i*37)%7-3)*.5}deg">${esc(kw)}<i>${ps.length}</i></button>`; }).join('') +
  (kwSorted.length > 16 ? `<button type="button" class="rl-more" aria-expanded="false">+ ${kwSorted.length - 16} more</button>` : '');
const moreBtn = $('.rl-more');
if (moreBtn) moreBtn.addEventListener('click', () => { const open = $('.rl-kws').classList.toggle('all');
  moreBtn.setAttribute('aria-expanded', open); moreBtn.textContent = open ? 'fewer' : `+ ${kwSorted.length - 16} more`; });

/* ---------- search ---------- */
const input = $('#rl-q'), count = $('.rl-count'), results = $('.rl-results');
let kwMode = null, subMode = null, famMode = null, hits = null, active = -1;
function find(q){
  if (kwMode) return KW.get(kwMode) || [];
  if (subMode) return subMode.items.slice();
  if (famMode) return P.filter(p => p.fam === famMode);
  q = q.trim().toLowerCase(); if (!q) return null;
  const toks = q.split(/\s+/);
  return P.filter(p => toks.every(t => p.hay.includes(t)));
}
function mark(s, q){
  const toks = q.trim().toLowerCase().split(/\s+/).filter(t => t.length > 1);
  let out = esc(s); if (!toks.length || kwMode || subMode || famMode) return out;
  toks.forEach(t => { out = out.replace(new RegExp('('+t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','gi'), '<mark>$1</mark>'); });
  return out;
}
function run(){
  const q = input.value;
  hits = find(q); active = -1;
  const set = hits ? new Set(hits.map(p => p.n)) : null;
  root.classList.toggle('searching', !!set);
  P.forEach(p => { const on = !set || set.has(p.n);
    stEl[p.n].classList.toggle('dim', !on); stEl[p.n].classList.toggle('hit', !!set && on);
    rowEl[p.n].hidden = !on; });
  sheets.querySelectorAll('.rl-grp').forEach(g => g.hidden = !g.querySelector('.rl-row:not([hidden])'));
  sheets.querySelectorAll('.rl-card').forEach(c => c.hidden = !c.querySelector('.rl-row:not([hidden])'));
  root.querySelectorAll('.rl-kw').forEach(b => b.setAttribute('aria-pressed', b.dataset.kw === kwMode));
  world.querySelectorAll('.rl-sub').forEach(b => b.classList.toggle('on', !!subMode && +b.dataset.sub === subMode.i));
  world.querySelectorAll('.rl-fam').forEach(b => b.classList.toggle('on', b.dataset.fam === famMode));
  count.textContent = set ? `${hits.length} of ${N}` : `${N}`;
  if (!set){ results.hidden = true; results.innerHTML = ''; return; }
  results.hidden = false;
  results.innerHTML = hits.length
    ? hits.slice(0, 40).map((p,i) => `<li><button type="button" data-id="${p.n}" data-i="${i}">${mk(p)}<span>${mark(p.title, q)}</span><em>${p.year}</em></button></li>`).join('') + (hits.length > 40 ? `<li class="more">+ ${hits.length - 40} more on the map</li>` : '')
    : `<li class="none">Nothing yet. Try <button type="button" data-try="metaphor">metaphor</button>, <button type="button" data-try="memory">memory</button>, or <button type="button" data-try="music">music</button>.</li>`;
}
function setQuery(text, mode){
  kwMode = mode === 'kw' ? text : null; subMode = mode === 'sub' ? SUBS[text] : null; famMode = mode === 'fam' ? text : null;
  input.value = mode === 'sub' ? SUBS[text].label : mode === 'fam' ? F[text].name : text;
  run(); fitHits();
}
function fitHits(){
  if (!hits || !hits.length || root.dataset.view !== 'map') return;
  if (hits.length === 1) return select(hits[0]);
  const xs = hits.map(p => p.node.x), ys = hits.map(p => p.node.y);
  fitBox(Math.min(...xs) - 60, Math.min(...ys) - 60, Math.max(...xs) + BW + 30, Math.max(...ys) + 60, true, 1.1);
}
input.addEventListener('input', () => { kwMode = subMode = famMode = null; run(); });
input.addEventListener('keydown', e => {
  const btns = [...results.querySelectorAll('button[data-id]')];
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp'){
    if (!btns.length) return; e.preventDefault();
    active = (active + (e.key === 'ArrowDown' ? 1 : -1) + btns.length) % btns.length;
    btns.forEach((b,i) => b.classList.toggle('act', i === active)); btns[active].scrollIntoView({block:'nearest'});
    select(P[btns[active].dataset.id - 1], {keepFocus:true});
  } else if (e.key === 'Enter'){
    e.preventDefault();
    if (active >= 0 && btns[active]) select(P[btns[active].dataset.id - 1]); else fitHits();
  } else if (e.key === 'Escape'){ input.value = ''; kwMode = subMode = famMode = null; run(); }
});
root.querySelector('.rl-kws').addEventListener('click', e => { const b = e.target.closest('.rl-kw'); if (!b) return;
  if (kwMode === b.dataset.kw) setQuery('', null); else setQuery(b.dataset.kw, 'kw'); });
results.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.try){ setQuery(b.dataset.try, 'kw'); return; }
  select(P[b.dataset.id - 1]);
});
$('.rl-clear').addEventListener('click', () => { setQuery('', null); input.focus(); });

/* ---------- selection + detail ---------- */
if (matchMedia('(max-width: 860px)').matches) $('.rl-empty p').innerHTML = 'tap a title<br>to see the details';
const detail = $('.rl-detail'), empty = detail.innerHTML;
let sel = null;
function related(p){
  return P.filter(o => o !== p).map(o => ({o, s:o.kws.filter(x => p.kws.includes(x)).length + (o.sub === p.sub ? .5 : 0)}))
    .filter(r => r.s >= 1).sort((a,b) => b.s - a.s || a.o.n - b.o.n);
}
function select(p, opt={}){
  if (sel){ stEl[sel.n].classList.remove('sel'); rowEl[sel.n].classList.remove('sel'); }
  world.querySelectorAll('.rl-st.rel').forEach(b => b.classList.remove('rel'));
  sel = p;
  if (!p){ detail.innerHTML = empty; root.classList.remove('selected'); try { history.replaceState(null,'',location.pathname); } catch(e){} return; }
  stEl[p.n].classList.add('sel'); rowEl[p.n].classList.add('sel'); root.classList.add('selected');
  cur = ORDER.indexOf(p.fam); navState();
  const f = F[p.fam], rel = related(p);
  rel.slice(0, 6).forEach(({o}) => stEl[o.n].classList.add('rel'));     // its closest papers get a half-filled sticker
  const href = p.url || 'https://scholar.google.com/scholar?q=' + encodeURIComponent(p.title);
  detail.innerHTML = `
    <div class="rl-d-top"><span class="rl-big ${shapeCls(p)}" style="${stickerVars(p)}" aria-hidden="true">${p.fav ? STAR : `<span>${p.n}</span>`}</span>
      <span class="rl-d-n">N° ${pad3(p.n)}${p.year ? ' &middot; ' + p.year : ''}</span>
      <button type="button" class="rl-d-x" aria-label="Close details">&times;</button></div>
    <p class="rl-d-fam" style="--l:${f.l};--i:${f.i}">${esc(f.name)} &middot; ${esc(p.sub.full.toLowerCase())}</p>
    <h2>${esc(p.title)}</h2>
    ${p.cite ? `<p class="rl-d-cite">${esc(p.cite)}</p>` : ''}
    ${p.fav ? `<p class="rl-d-note">A favorite this year.</p>` : ''}
    ${p.note ? `<p class="rl-d-note">${esc(p.note)}</p>` : ''}
    <div class="rl-d-kws">${p.kws.map(x => `<button type="button" class="rl-kw" data-kw="${esc(x)}" style="--l:${f.l};--i:${f.i}">${esc(x)}</button>`).join('')}</div>
    <a class="rl-d-link" href="${esc(href)}" target="_blank" rel="noopener">${p.url ? 'read it' : 'find it on scholar'} &#8599;</a>
    ${rel.length ? `<p class="rl-d-rh">shares a thread with</p><ul class="rl-d-rel">${rel.slice(0,6).map(({o}) => `<li><button type="button" data-id="${o.n}">${mk(o)}<span>${esc(o.title)}</span></button></li>`).join('')}</ul>` : ''}`;
  if (root.dataset.view === 'map') centerOn(p.rx + BW/2, p.node.y, 1);
  else if (!opt.keepFocus) rowEl[p.n].scrollIntoView({block:'nearest', behavior:'smooth'});
  if (!opt.keepFocus && !opt.quiet){
    if (matchMedia('(max-width: 860px)').matches) detail.scrollIntoView({block:'start', behavior:'smooth'});
    else { const pad = $('.rl-pad'), r = detail.getBoundingClientRect(), pr = pad.getBoundingClientRect();
      if (r.top > pr.bottom - 160) pad.scrollTo({top:pad.scrollTop + r.top - pr.top - 24, behavior:'smooth'}); }
  }
  try { history.replaceState(null, '', '#' + p.n); } catch(e){}
}
detail.addEventListener('click', e => {
  if (e.target.closest('.rl-d-x')) return select(null);
  const kb = e.target.closest('[data-kw]'); if (kb) return setQuery(kb.dataset.kw, 'kw');
  const rb = e.target.closest('button[data-id]'); if (rb) select(P[rb.dataset.id - 1]);
});
world.addEventListener('click', e => {
  const st = e.target.closest('.rl-st'); if (st) return select(sel && sel.n == st.dataset.id ? null : P[st.dataset.id - 1]);
  const sb = e.target.closest('.rl-sub'); if (sb) return (subMode && subMode.i == sb.dataset.sub) ? setQuery('', null) : setQuery(+sb.dataset.sub, 'sub');
  const fb = e.target.closest('.rl-fam'); if (fb){ if (hits) setQuery('', null); focusFam(+fb.dataset.i); }
});
sheets.addEventListener('click', e => { const r = e.target.closest('.rl-row'); if (r) select(sel && sel.n == r.dataset.id ? null : P[r.dataset.id - 1]); });

/* ---------- keys ---------- */
document.addEventListener('keydown', e => {
  if (e.key === '/' && document.activeElement !== input && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)){ e.preventDefault(); input.focus(); }
  else if (e.key === 'Escape' && document.activeElement !== input && sel) select(null);
  else if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)
    && root.getBoundingClientRect().top < innerHeight*.5){ e.preventDefault(); focusFam(e.key === 'ArrowRight' ? cur + 1 : (cur < 0 ? ORDER.length - 1 : cur - 1)); }
});

/* ---------- start ---------- */
root.querySelectorAll('.rl-n').forEach(el => el.textContent = N);
count.textContent = N;
input.placeholder = 'a title, an author, an idea';
const navH = () => { const n = document.querySelector('.nav'); root.style.setProperty('--navh', (n ? n.offsetHeight : 64) + 'px'); };
navH();
setView(matchMedia('(max-width: 860px)').matches ? 'sheet' : 'map');
addEventListener('resize', () => { navH(); if (root.dataset.view === 'map' && !sel && !hits){ if (cur < 0) fitAll(); else focusFam(cur, false); } });
const h = +location.hash.slice(1); if (h >= 1 && h <= N) setTimeout(() => select(P[h-1], {quiet:true}), 60);
})();
