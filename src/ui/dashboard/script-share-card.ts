export const DASHBOARD_SCRIPT_SHARE_CARD = `    const SHARE_CARD_STREAM_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 920 190" preserveAspectRatio="none" fill="none"><defs><linearGradient id="stream0"><stop stop-color="#02e7bb" stop-opacity="0"/><stop offset=".32" stop-color="#02e7bb"/><stop offset=".63" stop-color="#69ffdf"/><stop offset="1" stop-color="#02e7bb" stop-opacity=".46"/></linearGradient><linearGradient id="stream1"><stop stop-color="#5387ff" stop-opacity="0"/><stop offset=".32" stop-color="#5387ff"/><stop offset=".63" stop-color="#98f8ff"/><stop offset="1" stop-color="#5387ff" stop-opacity=".46"/></linearGradient><pattern id="tinyGrid" width="42" height="38" patternUnits="userSpaceOnUse"><path d="M42 0H0V38" stroke="#98f8ff" stroke-opacity=".08"/><path d="M0 3V0H3M39 0H42V3M0 35V38H3" stroke="#98f8ff" stroke-opacity=".36"/></pattern></defs><path fill="url(#tinyGrid)" d="M0 0H920V190H0Z"/><g fill="#98f8ff"><circle cx="243.2" cy="131.8" r="0.5" opacity="0.8"/><circle cx="280" cy="123.3" r="1.4" opacity="0.7"/><circle cx="270.3" cy="100.6" r="0.5" opacity="0.8"/><circle cx="611.8" cy="-7.5" r="0.5" opacity="0.7"/><circle cx="262.1" cy="113.9" r="0.7" opacity="0.5"/><circle cx="275.9" cy="119.3" r="0.5" opacity="0.4"/><circle cx="663.6" cy="-0.9" r="0.5" opacity="0.5"/><circle cx="583.9" cy="130.6" r="1.4" opacity="0.6"/><circle cx="96.2" cy="91.3" r="0.7" opacity="0.6"/><circle cx="74.1" cy="84.4" r="2" opacity="0.4"/><circle cx="815.1" cy="153.3" r="1.9" opacity="0.2"/><circle cx="113.8" cy="156.8" r="0.5" opacity="0.5"/><circle cx="118.8" cy="139.7" r="0.5" opacity="0.6"/><circle cx="153.4" cy="140.2" r="0.5" opacity="0.3"/><circle cx="84.9" cy="183.7" r="0.5" opacity="0.8"/><circle cx="206.7" cy="84.5" r="1" opacity="0.4"/><circle cx="483.1" cy="77.7" r="0.5" opacity="0.8"/><circle cx="383.1" cy="95" r="0.7" opacity="0.2"/><circle cx="764" cy="41" r="0.9" opacity="0.4"/><circle cx="246.2" cy="73.2" r="0.5" opacity="0.8"/><circle cx="24.9" cy="76.5" r="0.8" opacity="0.6"/><circle cx="774.1" cy="23.5" r="2" opacity="0.2"/><circle cx="501.7" cy="119.8" r="0.7" opacity="0.4"/><circle cx="596.1" cy="102.3" r="0.8" opacity="0.7"/><circle cx="713.3" cy="48.8" r="1.6" opacity="0.7"/><circle cx="381" cy="123" r="0.5" opacity="0.2"/><circle cx="456.4" cy="46.4" r="1.8" opacity="0.5"/><circle cx="576.9" cy="179.6" r="0.7" opacity="0.5"/><circle cx="77.7" cy="106.1" r="0.5" opacity="0.6"/><circle cx="828" cy="187.1" r="0.9" opacity="0.2"/><circle cx="497.4" cy="130.3" r="0.5" opacity="0.6"/><circle cx="142.2" cy="147.7" r="1.3" opacity="0.4"/><circle cx="284.2" cy="93.3" r="0.8" opacity="0.2"/><circle cx="586" cy="68.9" r="1.2" opacity="0.8"/><circle cx="881.8" cy="149.2" r="1.3" opacity="0.2"/><circle cx="630.4" cy="65.2" r="0.5" opacity="0.5"/><circle cx="562.2" cy="115.5" r="0.5" opacity="0.4"/><circle cx="348.9" cy="71.7" r="1.8" opacity="0.7"/><circle cx="230.6" cy="136.3" r="0.5" opacity="0.4"/><circle cx="891.4" cy="72.4" r="0.6" opacity="0.3"/><circle cx="731.1" cy="18.8" r="0.5" opacity="0.4"/><circle cx="85.4" cy="80.5" r="0.5" opacity="0.5"/><circle cx="905.4" cy="135.4" r="0.5" opacity="0.3"/><circle cx="812.9" cy="144.6" r="0.9" opacity="0.5"/><circle cx="101.6" cy="126.8" r="0.5" opacity="0.3"/><circle cx="715.1" cy="78.4" r="1.4" opacity="0.2"/><circle cx="510.3" cy="130.9" r="2" opacity="0.2"/><circle cx="222.1" cy="150.6" r="0.5" opacity="0.6"/><circle cx="77.3" cy="146.5" r="1.5" opacity="0.2"/><circle cx="235.6" cy="108" r="0.5" opacity="0.6"/><circle cx="42.8" cy="101.3" r="0.6" opacity="0.8"/><circle cx="562.2" cy="123" r="1.4" opacity="0.3"/><circle cx="281.6" cy="85.2" r="0.9" opacity="0.6"/><circle cx="23.7" cy="108.1" r="0.5" opacity="0.5"/><circle cx="20.9" cy="76.6" r="0.5" opacity="0.7"/><circle cx="94" cy="74.1" r="0.5" opacity="0.6"/><circle cx="233.8" cy="119.9" r="0.5" opacity="0.4"/><circle cx="37.2" cy="62.6" r="1.5" opacity="0.2"/><circle cx="309.6" cy="56" r="1.8" opacity="0.8"/><circle cx="197.7" cy="17.7" r="0.5" opacity="0.7"/><circle cx="101" cy="49.7" r="0.5" opacity="0.5"/><circle cx="491.3" cy="43.1" r="0.5" opacity="0.4"/><circle cx="872.3" cy="181.6" r="0.5" opacity="0.4"/><circle cx="573.8" cy="27.8" r="0.5" opacity="0.2"/><circle cx="524.6" cy="164" r="0.7" opacity="0.3"/><circle cx="760.1" cy="168.7" r="0.6" opacity="0.6"/><circle cx="672.3" cy="15.1" r="0.5" opacity="0.2"/><circle cx="920.4" cy="11" r="0.5" opacity="0.2"/><circle cx="596.6" cy="38.1" r="0.5" opacity="0.7"/><circle cx="128.3" cy="120.6" r="1.6" opacity="0.3"/><circle cx="274.7" cy="96.2" r="0.5" opacity="0.6"/><circle cx="759.5" cy="-10.3" r="0.5" opacity="0.5"/><circle cx="461.5" cy="29.1" r="1.4" opacity="0.2"/><circle cx="392.9" cy="82.3" r="0.5" opacity="0.4"/><circle cx="747.5" cy="155.9" r="0.5" opacity="0.4"/><circle cx="188.2" cy="114.9" r="1.4" opacity="0.4"/><circle cx="217.8" cy="147.5" r="2" opacity="0.6"/><circle cx="139.4" cy="75.6" r="0.8" opacity="0.2"/><circle cx="713.6" cy="114.8" r="1.7" opacity="0.8"/><circle cx="630.9" cy="-4.1" r="1.6" opacity="0.8"/><circle cx="669.4" cy="10.8" r="0.5" opacity="0.7"/><circle cx="118.8" cy="181.2" r="0.5" opacity="0.8"/><circle cx="802.2" cy="59" r="0.7" opacity="0.8"/><circle cx="40.3" cy="145" r="0.8" opacity="0.5"/><circle cx="377.2" cy="98.9" r="0.6" opacity="0.8"/><circle cx="298.6" cy="108.7" r="0.7" opacity="0.5"/><circle cx="700.2" cy="120" r="0.7" opacity="0.5"/><circle cx="124.4" cy="152.6" r="0.5" opacity="0.2"/><circle cx="110.9" cy="13.8" r="0.6" opacity="0.3"/><circle cx="614.8" cy="92" r="1.2" opacity="0.4"/><circle cx="828.8" cy="-8.2" r="0.5" opacity="0.6"/><circle cx="622.8" cy="177.6" r="0.6" opacity="0.8"/><circle cx="825.1" cy="49.1" r="0.6" opacity="0.5"/><circle cx="798.6" cy="132.5" r="0.5" opacity="0.7"/><circle cx="320.6" cy="75.6" r="0.6" opacity="0.4"/><circle cx="58.2" cy="48.8" r="0.7" opacity="0.7"/><circle cx="711.4" cy="99.4" r="2.2" opacity="0.5"/><circle cx="202.4" cy="149.7" r="0.6" opacity="0.5"/><circle cx="545.3" cy="54.2" r="2" opacity="0.3"/><circle cx="188.3" cy="16.6" r="0.8" opacity="0.2"/><circle cx="574.7" cy="87.5" r="1.9" opacity="0.3"/><circle cx="401.7" cy="83.7" r="0.5" opacity="0.6"/><circle cx="311.8" cy="78.3" r="0.6" opacity="0.3"/><circle cx="281.9" cy="117.1" r="0.6" opacity="0.8"/><circle cx="884.5" cy="94.7" r="0.5" opacity="0.3"/><circle cx="396.9" cy="121.2" r="1.1" opacity="0.3"/><circle cx="319.7" cy="112" r="0.5" opacity="0.8"/><circle cx="646" cy="53.5" r="0.5" opacity="0.7"/><circle cx="677.1" cy="72.6" r="0.5" opacity="0.6"/><circle cx="139.2" cy="145" r="0.6" opacity="0.2"/><circle cx="210.8" cy="123.2" r="0.6" opacity="0.5"/><circle cx="601.9" cy="-8.2" r="0.5" opacity="0.4"/><circle cx="156.5" cy="148.1" r="1.1" opacity="0.3"/><circle cx="357.8" cy="66.4" r="0.5" opacity="0.5"/><circle cx="245.7" cy="68.8" r="1.8" opacity="0.8"/><circle cx="162" cy="85" r="0.5" opacity="0.6"/><circle cx="521.4" cy="158.7" r="0.5" opacity="0.4"/><circle cx="536.3" cy="114.3" r="0.5" opacity="0.8"/><circle cx="205.3" cy="96.3" r="0.5" opacity="0.6"/><circle cx="781.2" cy="4.3" r="0.5" opacity="0.8"/><circle cx="91.5" cy="168.4" r="0.5" opacity="0.4"/><circle cx="589" cy="186.4" r="0.5" opacity="0.4"/><circle cx="142.3" cy="127.7" r="0.5" opacity="0.3"/><circle cx="558.7" cy="96.7" r="1.2" opacity="0.3"/><circle cx="609.4" cy="93.3" r="0.5" opacity="0.4"/><circle cx="687.7" cy="126.2" r="1.9" opacity="0.3"/><circle cx="208.1" cy="158.3" r="1" opacity="0.5"/><circle cx="539.4" cy="85.1" r="0.8" opacity="0.6"/><circle cx="591.8" cy="142.9" r="0.6" opacity="0.2"/><circle cx="163.2" cy="7.3" r="0.5" opacity="0.6"/><circle cx="478.9" cy="23.2" r="0.8" opacity="0.3"/><circle cx="840.4" cy="181.8" r="0.7" opacity="0.3"/><circle cx="706" cy="53.1" r="0.5" opacity="0.6"/><circle cx="106.9" cy="92.1" r="0.5" opacity="0.8"/><circle cx="782.6" cy="70" r="1" opacity="0.2"/><circle cx="477.7" cy="35.8" r="0.5" opacity="0.4"/><circle cx="822.2" cy="20.1" r="1.7" opacity="0.8"/><circle cx="422.5" cy="88.4" r="0.5" opacity="0.5"/><circle cx="525.3" cy="71.3" r="1.7" opacity="0.6"/><circle cx="892.9" cy="103.3" r="0.5" opacity="0.4"/><circle cx="763.9" cy="9.4" r="1.3" opacity="0.7"/><circle cx="577" cy="115.1" r="0.5" opacity="0.2"/><circle cx="367.6" cy="77.6" r="0.5" opacity="0.8"/><circle cx="229.2" cy="53.4" r="1.5" opacity="0.8"/><circle cx="135.6" cy="71.1" r="0.5" opacity="0.6"/><circle cx="352.9" cy="93.4" r="0.7" opacity="0.6"/><circle cx="201.5" cy="42.5" r="0.6" opacity="0.5"/><circle cx="558.7" cy="106.3" r="1.9" opacity="0.3"/><circle cx="923.6" cy="45.1" r="0.6" opacity="0.5"/><circle cx="599.6" cy="72.6" r="1.4" opacity="0.5"/><circle cx="827.1" cy="52.2" r="0.5" opacity="0.3"/><circle cx="308.3" cy="90.6" r="0.6" opacity="0.5"/><circle cx="847.9" cy="88" r="0.6" opacity="0.4"/><circle cx="284.8" cy="75.6" r="0.5" opacity="0.4"/><circle cx="78.3" cy="155.4" r="0.5" opacity="0.8"/><circle cx="561.9" cy="115.6" r="1" opacity="0.6"/><circle cx="588.6" cy="171.2" r="0.6" opacity="0.7"/><circle cx="21.1" cy="18.6" r="2" opacity="0.5"/><circle cx="50.6" cy="33" r="0.5" opacity="0.2"/><circle cx="261.3" cy="39.6" r="0.5" opacity="0.7"/><circle cx="837.7" cy="-1.1" r="0.5" opacity="0.4"/><circle cx="42.6" cy="147.8" r="1.8" opacity="0.6"/><circle cx="451.6" cy="140.1" r="0.5" opacity="0.5"/><circle cx="658.3" cy="133.5" r="0.6" opacity="0.3"/><circle cx="275.3" cy="107.3" r="0.7" opacity="0.7"/><circle cx="31.6" cy="187.6" r="0.7" opacity="0.8"/><circle cx="278.1" cy="131.5" r="0.5" opacity="0.5"/><circle cx="515.9" cy="48.3" r="0.5" opacity="0.2"/><circle cx="21.5" cy="56.8" r="2.2" opacity="0.4"/><circle cx="794.9" cy="141.8" r="0.5" opacity="0.4"/><circle cx="417.6" cy="64.9" r="1.6" opacity="0.8"/><circle cx="560.2" cy="38.5" r="0.5" opacity="0.6"/><circle cx="687.9" cy="175.4" r="1" opacity="0.2"/><circle cx="390.5" cy="127.5" r="0.5" opacity="0.8"/><circle cx="699.8" cy="91.3" r="1.1" opacity="0.2"/><circle cx="531.7" cy="167.7" r="0.5" opacity="0.2"/><circle cx="353.8" cy="77.4" r="1.9" opacity="0.3"/><circle cx="429.3" cy="39.8" r="1.1" opacity="0.7"/><circle cx="648.1" cy="111.4" r="0.5" opacity="0.3"/><circle cx="861.8" cy="179.4" r="1.1" opacity="0.8"/><circle cx="868.5" cy="116.1" r="0.5" opacity="0.4"/><circle cx="351.3" cy="70.1" r="0.5" opacity="0.4"/><circle cx="231.4" cy="45.4" r="0.7" opacity="0.2"/><circle cx="649.8" cy="78.2" r="1.2" opacity="0.7"/><circle cx="277" cy="77" r="0.8" opacity="0.3"/><circle cx="27.6" cy="24" r="0.5" opacity="0.8"/><circle cx="615.2" cy="3.9" r="0.9" opacity="0.5"/><circle cx="263.8" cy="43" r="0.5" opacity="0.5"/><circle cx="47.2" cy="70.9" r="0.5" opacity="0.6"/><circle cx="511.7" cy="39.8" r="0.5" opacity="0.6"/><circle cx="288.9" cy="62.6" r="0.5" opacity="0.7"/><circle cx="242.8" cy="65.6" r="0.5" opacity="0.5"/><circle cx="271.2" cy="124.8" r="0.5" opacity="0.5"/><circle cx="166" cy="139.1" r="0.5" opacity="0.6"/><circle cx="441.6" cy="121.4" r="0.6" opacity="0.6"/><circle cx="198.3" cy="34.5" r="0.5" opacity="0.5"/><circle cx="417" cy="90.8" r="1.9" opacity="0.4"/><circle cx="38.5" cy="174.4" r="1.1" opacity="0.5"/><circle cx="163.9" cy="25.6" r="0.5" opacity="0.3"/><circle cx="490.4" cy="95.5" r="0.5" opacity="0.2"/><circle cx="79.6" cy="93.4" r="0.5" opacity="0.8"/><circle cx="914.4" cy="46.1" r="0.5" opacity="0.5"/><circle cx="899.9" cy="0" r="0.5" opacity="0.3"/><circle cx="204.5" cy="33.9" r="0.5" opacity="0.4"/><circle cx="658.5" cy="157.8" r="0.5" opacity="0.2"/><circle cx="367.5" cy="118.1" r="0.6" opacity="0.4"/><circle cx="723.2" cy="101.1" r="0.6" opacity="0.8"/><circle cx="678.3" cy="104.7" r="2" opacity="0.6"/><circle cx="558.3" cy="155.7" r="0.5" opacity="0.5"/><circle cx="912.1" cy="182.8" r="0.5" opacity="0.3"/><circle cx="638.6" cy="51.6" r="0.9" opacity="0.4"/><circle cx="702.9" cy="62.4" r="0.7" opacity="0.3"/><circle cx="565.6" cy="171.8" r="0.5" opacity="0.5"/><circle cx="579" cy="149.6" r="2.2" opacity="0.3"/><circle cx="709" cy="39.9" r="1.2" opacity="0.4"/><circle cx="49.4" cy="28.4" r="0.5" opacity="0.3"/><circle cx="900.9" cy="183.6" r="0.5" opacity="0.4"/><circle cx="142.6" cy="3.9" r="0.5" opacity="0.3"/><circle cx="806.4" cy="17.2" r="1.2" opacity="0.4"/><circle cx="220.8" cy="105.7" r="0.5" opacity="0.7"/><circle cx="119.8" cy="182.9" r="1.6" opacity="0.7"/><circle cx="172.1" cy="147.2" r="1.8" opacity="0.4"/><circle cx="438.9" cy="48.1" r="0.5" opacity="0.8"/><circle cx="578" cy="106.7" r="1.1" opacity="0.7"/><circle cx="489.5" cy="103.8" r="0.5" opacity="0.8"/><circle cx="858.3" cy="108.8" r="0.5" opacity="0.4"/><circle cx="427.2" cy="66" r="0.9" opacity="0.2"/><circle cx="17" cy="-9.2" r="0.5" opacity="0.7"/><circle cx="415.6" cy="114.3" r="0.5" opacity="0.3"/><circle cx="915.1" cy="66.6" r="1.3" opacity="0.6"/><circle cx="881" cy="25.7" r="0.5" opacity="0.4"/><circle cx="495" cy="64.2" r="0.5" opacity="0.6"/><circle cx="743.6" cy="18.3" r="0.5" opacity="0.8"/><circle cx="181" cy="110" r="0.5" opacity="0.2"/><circle cx="100.7" cy="97.9" r="0.5" opacity="0.2"/><circle cx="382.1" cy="58.2" r="0.5" opacity="0.3"/><circle cx="885.4" cy="146.5" r="2.2" opacity="0.6"/><circle cx="370.7" cy="96.1" r="1.1" opacity="0.5"/><circle cx="878.7" cy="117.9" r="0.5" opacity="0.6"/><circle cx="763" cy="63.7" r="0.7" opacity="0.7"/><circle cx="495.9" cy="108.9" r="0.9" opacity="0.5"/><circle cx="276.5" cy="41.7" r="0.5" opacity="0.4"/><circle cx="151.5" cy="175.5" r="0.5" opacity="0.6"/><circle cx="638.3" cy="122.4" r="0.5" opacity="0.8"/><circle cx="224.5" cy="40.4" r="1.6" opacity="0.6"/><circle cx="220.4" cy="97.4" r="0.5" opacity="0.2"/><circle cx="850.8" cy="152.6" r="0.5" opacity="0.2"/><circle cx="451.3" cy="42" r="0.8" opacity="0.5"/></g><g><path d="M-10 184 C170 200 200 -100 352 82 C485 186 551 199 703 70 S846 40 944 8" stroke="url(#stream0)" stroke-width="1.38" opacity="0.20"/><path d="M-10 179.2 C170 192.9 200 -91.3 352 82.7 C485 185 551 191.6 703 72.1 S846 46.8 944 11.8" stroke="url(#stream0)" stroke-width="0.82" opacity="0.20"/><path d="M-10 174.4 C170 185.7 200 -82.6 352 83.3 C485 184 551 184.3 703 74.1 S846 53.6 944 15.6" stroke="url(#stream0)" stroke-width="0.82" opacity="0.22"/><path d="M-10 169.7 C170 178.6 200 -73.8 352 84 C485 183 551 176.9 703 76.2 S846 60.3 944 19.3" stroke="url(#stream0)" stroke-width="0.82" opacity="0.23"/><path d="M-10 164.9 C170 171.4 200 -65.1 352 84.7 C485 182 551 169.6 703 78.2 S846 67.1 944 23.1" stroke="url(#stream0)" stroke-width="0.82" opacity="0.26"/><path d="M-10 160.1 C170 164.3 200 -56.4 352 85.3 C485 181 551 162.2 703 80.3 S846 73.9 944 26.9" stroke="url(#stream0)" stroke-width="0.82" opacity="0.29"/><path d="M-10 155.3 C170 157.2 200 -47.7 352 86 C485 180 551 154.8 703 82.3 S846 80.7 944 30.7" stroke="url(#stream0)" stroke-width="0.82" opacity="0.32"/><path d="M-10 150.6 C170 150 200 -38.9 352 86.7 C485 179 551 147.5 703 84.4 S846 87.4 944 34.4" stroke="url(#stream0)" stroke-width="0.82" opacity="0.36"/><path d="M-10 145.8 C170 142.9 200 -30.2 352 87.3 C485 178 551 140.1 703 86.4 S846 94.2 944 38.2" stroke="url(#stream0)" stroke-width="0.82" opacity="0.41"/><path d="M-10 141 C170 135.8 200 -21.5 352 88 C485 177 551 132.8 703 88.5 S846 101 944 42" stroke="url(#stream0)" stroke-width="1.38" opacity="0.45"/><path d="M-10 136.2 C170 128.6 200 -12.8 352 88.7 C485 176 551 125.4 703 90.6 S846 107.8 944 45.8" stroke="url(#stream0)" stroke-width="0.82" opacity="0.49"/><path d="M-10 131.4 C170 121.5 200 -4.1 352 89.3 C485 175 551 118 703 92.6 S846 114.6 944 49.6" stroke="url(#stream0)" stroke-width="0.82" opacity="0.54"/><path d="M-10 126.7 C170 114.3 200 4.7 352 90 C485 174 551 110.7 703 94.7 S846 121.3 944 53.3" stroke="url(#stream0)" stroke-width="0.82" opacity="0.57"/><path d="M-10 121.9 C170 107.2 200 13.4 352 90.7 C485 173 551 103.3 703 96.7 S846 128.1 944 57.1" stroke="url(#stream0)" stroke-width="0.82" opacity="0.61"/><path d="M-10 117.1 C170 100.1 200 22.1 352 91.3 C485 172 551 95.9 703 98.8 S846 134.9 944 60.9" stroke="url(#stream0)" stroke-width="0.82" opacity="0.64"/><path d="M-10 112.3 C170 92.9 200 30.8 352 92 C485 171 551 88.6 703 100.8 S846 141.7 944 64.7" stroke="url(#stream0)" stroke-width="0.82" opacity="0.67"/><path d="M-10 107.6 C170 85.8 200 39.6 352 92.7 C485 170 551 81.2 703 102.9 S846 148.4 944 68.4" stroke="url(#stream0)" stroke-width="0.82" opacity="0.68"/><path d="M-10 102.8 C170 78.6 200 48.3 352 93.3 C485 169 551 73.9 703 104.9 S846 155.2 944 72.2" stroke="url(#stream0)" stroke-width="0.82" opacity="0.70"/><path d="M-10 98 C170 71.5 200 57 352 94 C485 168 551 66.5 703 107 S846 162 944 76" stroke="url(#stream0)" stroke-width="1.38" opacity="0.70"/><path d="M-10 93.2 C170 64.4 200 65.7 352 94.7 C485 167 551 59.1 703 109.1 S846 168.8 944 79.8" stroke="url(#stream0)" stroke-width="0.82" opacity="0.70"/><path d="M-10 88.4 C170 57.2 200 74.4 352 95.3 C485 166 551 51.8 703 111.1 S846 175.6 944 83.6" stroke="url(#stream0)" stroke-width="0.82" opacity="0.68"/><path d="M-10 83.7 C170 50.1 200 83.2 352 96 C485 165 551 44.4 703 113.2 S846 182.3 944 87.3" stroke="url(#stream0)" stroke-width="0.82" opacity="0.67"/><path d="M-10 78.9 C170 42.9 200 91.9 352 96.7 C485 164 551 37.1 703 115.2 S846 189.1 944 91.1" stroke="url(#stream0)" stroke-width="0.82" opacity="0.64"/><path d="M-10 74.1 C170 35.8 200 100.6 352 97.3 C485 163 551 29.7 703 117.3 S846 195.9 944 94.9" stroke="url(#stream0)" stroke-width="0.82" opacity="0.61"/><path d="M-10 69.3 C170 28.7 200 109.3 352 98 C485 162 551 22.3 703 119.3 S846 202.7 944 98.7" stroke="url(#stream0)" stroke-width="0.82" opacity="0.58"/><path d="M-10 64.6 C170 21.5 200 118.1 352 98.7 C485 161 551 15 703 121.4 S846 209.4 944 102.4" stroke="url(#stream0)" stroke-width="0.82" opacity="0.54"/><path d="M-10 59.8 C170 14.4 200 126.8 352 99.3 C485 160 551 7.6 703 123.4 S846 216.2 944 106.2" stroke="url(#stream0)" stroke-width="0.82" opacity="0.49"/><path d="M-10 55 C170 7.3 200 135.5 352 100 C485 159 551 0.3 703 125.5 S846 223 944 110" stroke="url(#stream0)" stroke-width="1.38" opacity="0.45"/><path d="M-10 50.2 C170 0.1 200 144.2 352 100.7 C485 158 551 -7.1 703 127.6 S846 229.8 944 113.8" stroke="url(#stream0)" stroke-width="0.82" opacity="0.41"/><path d="M-10 45.4 C170 -7 200 152.9 352 101.3 C485 157 551 -14.5 703 129.6 S846 236.6 944 117.6" stroke="url(#stream0)" stroke-width="0.82" opacity="0.36"/><path d="M-10 40.7 C170 -14.2 200 161.7 352 102 C485 156 551 -21.8 703 131.7 S846 243.3 944 121.3" stroke="url(#stream0)" stroke-width="0.82" opacity="0.32"/><path d="M-10 35.9 C170 -21.3 200 170.4 352 102.7 C485 155 551 -29.2 703 133.7 S846 250.1 944 125.1" stroke="url(#stream0)" stroke-width="0.82" opacity="0.29"/><path d="M-10 31.1 C170 -28.4 200 179.1 352 103.3 C485 154 551 -36.6 703 135.8 S846 256.9 944 128.9" stroke="url(#stream0)" stroke-width="0.82" opacity="0.26"/><path d="M-10 26.3 C170 -35.6 200 187.8 352 104 C485 153 551 -43.9 703 137.8 S846 263.7 944 132.7" stroke="url(#stream0)" stroke-width="0.82" opacity="0.23"/><path d="M-10 21.6 C170 -42.7 200 196.6 352 104.7 C485 152 551 -51.3 703 139.9 S846 270.4 944 136.4" stroke="url(#stream0)" stroke-width="0.82" opacity="0.22"/><path d="M-10 16.8 C170 -49.9 200 205.3 352 105.3 C485 151 551 -58.6 703 141.9 S846 277.2 944 140.2" stroke="url(#stream0)" stroke-width="0.82" opacity="0.20"/><path d="M-10 12 C170 -57 200 214 352 106 C485 150 551 -66 703 144 S846 284 944 144" stroke="url(#stream0)" stroke-width="1.38" opacity="0.20"/><path d="M-10 126 C150 94 212 4 350 87 S502 208 650 110 S792 51 940 166" stroke="url(#stream1)" stroke-width="1.38" opacity="0.20"/><path d="M-10 124 C150 97.4 212 8.8 350 87.6 S502 201.9 650 109.3 S792 54.4 940 160.4" stroke="url(#stream1)" stroke-width="0.82" opacity="0.20"/><path d="M-10 122 C150 100.8 212 13.5 350 88.2 S502 195.7 650 108.6 S792 57.9 940 154.8" stroke="url(#stream1)" stroke-width="0.82" opacity="0.22"/><path d="M-10 120 C150 104.3 212 18.3 350 88.8 S502 189.6 650 107.8 S792 61.3 940 149.2" stroke="url(#stream1)" stroke-width="0.82" opacity="0.23"/><path d="M-10 118 C150 107.7 212 23 350 89.4 S502 183.4 650 107.1 S792 64.8 940 143.6" stroke="url(#stream1)" stroke-width="0.82" opacity="0.26"/><path d="M-10 116 C150 111.1 212 27.8 350 90.1 S502 177.3 650 106.4 S792 68.2 940 137.9" stroke="url(#stream1)" stroke-width="0.82" opacity="0.29"/><path d="M-10 114 C150 114.5 212 32.5 350 90.7 S502 171.2 650 105.7 S792 71.7 940 132.3" stroke="url(#stream1)" stroke-width="0.82" opacity="0.32"/><path d="M-10 112 C150 117.9 212 37.3 350 91.3 S502 165 650 104.9 S792 75.1 940 126.7" stroke="url(#stream1)" stroke-width="0.82" opacity="0.36"/><path d="M-10 110 C150 121.3 212 42 350 91.9 S502 158.9 650 104.2 S792 78.6 940 121.1" stroke="url(#stream1)" stroke-width="0.82" opacity="0.41"/><path d="M-10 108 C150 124.8 212 46.8 350 92.5 S502 152.8 650 103.5 S792 82 940 115.5" stroke="url(#stream1)" stroke-width="1.38" opacity="0.45"/><path d="M-10 106 C150 128.2 212 51.5 350 93.1 S502 146.6 650 102.8 S792 85.4 940 109.9" stroke="url(#stream1)" stroke-width="0.82" opacity="0.49"/><path d="M-10 104 C150 131.6 212 56.3 350 93.7 S502 140.5 650 102.1 S792 88.9 940 104.3" stroke="url(#stream1)" stroke-width="0.82" opacity="0.54"/><path d="M-10 102 C150 135 212 61 350 94.3 S502 134.3 650 101.3 S792 92.3 940 98.7" stroke="url(#stream1)" stroke-width="0.82" opacity="0.57"/><path d="M-10 100 C150 138.4 212 65.8 350 94.9 S502 128.2 650 100.6 S792 95.8 940 93.1" stroke="url(#stream1)" stroke-width="0.82" opacity="0.61"/><path d="M-10 98 C150 141.8 212 70.5 350 95.6 S502 122.1 650 99.9 S792 99.2 940 87.4" stroke="url(#stream1)" stroke-width="0.82" opacity="0.64"/><path d="M-10 96 C150 145.3 212 75.3 350 96.2 S502 115.9 650 99.2 S792 102.7 940 81.8" stroke="url(#stream1)" stroke-width="0.82" opacity="0.67"/><path d="M-10 94 C150 148.7 212 80 350 96.8 S502 109.8 650 98.4 S792 106.1 940 76.2" stroke="url(#stream1)" stroke-width="0.82" opacity="0.68"/><path d="M-10 92 C150 152.1 212 84.8 350 97.4 S502 103.6 650 97.7 S792 109.6 940 70.6" stroke="url(#stream1)" stroke-width="0.82" opacity="0.70"/><path d="M-10 90 C150 155.5 212 89.5 350 98 S502 97.5 650 97 S792 113 940 65" stroke="url(#stream1)" stroke-width="1.38" opacity="0.70"/><path d="M-10 88 C150 158.9 212 94.3 350 98.6 S502 91.4 650 96.3 S792 116.4 940 59.4" stroke="url(#stream1)" stroke-width="0.82" opacity="0.70"/><path d="M-10 86 C150 162.3 212 99 350 99.2 S502 85.2 650 95.6 S792 119.9 940 53.8" stroke="url(#stream1)" stroke-width="0.82" opacity="0.68"/><path d="M-10 84 C150 165.8 212 103.8 350 99.8 S502 79.1 650 94.8 S792 123.3 940 48.2" stroke="url(#stream1)" stroke-width="0.82" opacity="0.67"/><path d="M-10 82 C150 169.2 212 108.5 350 100.4 S502 72.9 650 94.1 S792 126.8 940 42.6" stroke="url(#stream1)" stroke-width="0.82" opacity="0.64"/><path d="M-10 80 C150 172.6 212 113.2 350 101.1 S502 66.8 650 93.4 S792 130.2 940 36.9" stroke="url(#stream1)" stroke-width="0.82" opacity="0.61"/><path d="M-10 78 C150 176 212 118 350 101.7 S502 60.7 650 92.7 S792 133.7 940 31.3" stroke="url(#stream1)" stroke-width="0.82" opacity="0.58"/><path d="M-10 76 C150 179.4 212 122.8 350 102.3 S502 54.5 650 91.9 S792 137.1 940 25.7" stroke="url(#stream1)" stroke-width="0.82" opacity="0.54"/><path d="M-10 74 C150 182.8 212 127.5 350 102.9 S502 48.4 650 91.2 S792 140.6 940 20.1" stroke="url(#stream1)" stroke-width="0.82" opacity="0.49"/><path d="M-10 72 C150 186.3 212 132.3 350 103.5 S502 42.3 650 90.5 S792 144 940 14.5" stroke="url(#stream1)" stroke-width="1.38" opacity="0.45"/><path d="M-10 70 C150 189.7 212 137 350 104.1 S502 36.1 650 89.8 S792 147.4 940 8.9" stroke="url(#stream1)" stroke-width="0.82" opacity="0.41"/><path d="M-10 68 C150 193.1 212 141.8 350 104.7 S502 30 650 89.1 S792 150.9 940 3.3" stroke="url(#stream1)" stroke-width="0.82" opacity="0.36"/><path d="M-10 66 C150 196.5 212 146.5 350 105.3 S502 23.8 650 88.3 S792 154.3 940 -2.3" stroke="url(#stream1)" stroke-width="0.82" opacity="0.32"/><path d="M-10 64 C150 199.9 212 151.3 350 105.9 S502 17.7 650 87.6 S792 157.8 940 -7.9" stroke="url(#stream1)" stroke-width="0.82" opacity="0.29"/><path d="M-10 62 C150 203.3 212 156 350 106.6 S502 11.6 650 86.9 S792 161.2 940 -13.6" stroke="url(#stream1)" stroke-width="0.82" opacity="0.26"/><path d="M-10 60 C150 206.8 212 160.8 350 107.2 S502 5.4 650 86.2 S792 164.7 940 -19.2" stroke="url(#stream1)" stroke-width="0.82" opacity="0.23"/><path d="M-10 58 C150 210.2 212 165.5 350 107.8 S502 -0.7 650 85.4 S792 168.1 940 -24.8" stroke="url(#stream1)" stroke-width="0.82" opacity="0.22"/><path d="M-10 56 C150 213.6 212 170.3 350 108.4 S502 -6.9 650 84.7 S792 171.6 940 -30.4" stroke="url(#stream1)" stroke-width="0.82" opacity="0.20"/><path d="M-10 54 C150 217 212 175 350 109 S502 -13 650 84 S792 175 940 -36" stroke="url(#stream1)" stroke-width="1.38" opacity="0.20"/></g></svg>';
    let shareStreamImgPromise = null;
    function loadShareStreamImage() {
      if (shareStreamImgPromise) return shareStreamImgPromise;
      shareStreamImgPromise = new Promise((resolve) => {
        const img = new Image();
        const timer = setTimeout(() => resolve(null), 1200);
        img.onload = () => { clearTimeout(timer); resolve(img); };
        img.onerror = () => { clearTimeout(timer); resolve(null); };
        img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(SHARE_CARD_STREAM_SVG);
      });
      return shareStreamImgPromise;
    }

    async function exportShareCardPng() {
      const s = latestStats;
      if (!s) return;
      const L = t();
      const isZh = lang === 'zh-CN';
      const isDark = theme === 'dark';
      const decisionOn = !latestEnv || latestEnv.decisionEnabled !== false;
      const W = 1280, H = 874, scale = 2;
      const canvas = document.createElement('canvas');
      canvas.width = W * scale;
      canvas.height = H * scale;
      const ctx = canvas.getContext('2d');
      ctx.scale(scale, scale);

      const fontSans = 'Inter, -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif';
      const fontMono = '"SFMono-Regular", ui-monospace, Menlo, Consolas, monospace';
      const PAD = 32;
      const GAP = 16;

      // Exact ab-design palette (crisp marine-navy hero + architectural paper cards)
      const C = isDark ? {
        bg: '#090f19',
        paper: '#111c2a',
        inset: '#152335',
        line: '#243548',
        ink: '#edf4ff',
        muted: '#b1c1d4',
        subtle: '#8ea3bc',
        accent: '#49e4bc',
        emerald: '#36dcb1',
        emeraldInk: '#5fe4c2',
        emeraldSoft: '#113934',
        indigo: '#879bff',
        indigoInk: '#adbbff',
        irisBg: '#222e50',
        track: '#24354b',
        baseBar: '#506480',
        navy: '#0b2034',
        navy2: '#0a3040',
        mint: '#69ffdf',
        pale: '#c1d6e5',
        light: '#f6fcff',
        dotFill: '#111c2a',
        shadow: 'rgba(0, 0, 0, 0.32)',
      } : {
        bg: '#f2f5f8',
        paper: '#ffffff',
        inset: '#f5f8fa',
        line: '#dee6ed',
        ink: '#12243a',
        muted: '#475c72',
        subtle: '#62748b',
        accent: '#007966',
        emerald: '#0baa86',
        emeraldInk: '#007b64',
        emeraldSoft: '#e5f8f2',
        indigo: '#687be0',
        indigoInk: '#5060b9',
        irisBg: '#edf0ff',
        track: '#e7edf3',
        baseBar: '#b5c3d1',
        navy: '#091d34',
        navy2: '#0c3346',
        mint: '#69ffdf',
        pale: '#c1d6e5',
        light: '#f6fcff',
        dotFill: '#ffffff',
        shadow: 'rgba(23, 48, 83, 0.06)',
      };

      const rrPath = (targetCtx, x, y, w, h, r) => {
        const radii = Array.isArray(r) ? r : [r, r, r, r];
        const tl = Math.min(radii[0] || 0, w / 2, h / 2);
        const tr = Math.min(radii[1] || 0, w / 2, h / 2);
        const br = Math.min(radii[2] || 0, w / 2, h / 2);
        const bl = Math.min(radii[3] || 0, w / 2, h / 2);
        targetCtx.beginPath();
        targetCtx.moveTo(x + tl, y);
        targetCtx.lineTo(x + w - tr, y);
        targetCtx.quadraticCurveTo(x + w, y, x + w, y + tr);
        targetCtx.lineTo(x + w, y + h - br);
        targetCtx.quadraticCurveTo(x + w, y + h, x + w - br, y + h);
        targetCtx.lineTo(x + bl, y + h);
        targetCtx.quadraticCurveTo(x, y + h, x, y + h - bl);
        targetCtx.lineTo(x, y + tl);
        targetCtx.quadraticCurveTo(x, y, x + tl, y);
        targetCtx.closePath();
      };

      const drawCard = (x, y, w, h, r) => {
        ctx.save();
        ctx.shadowColor = C.shadow;
        ctx.shadowBlur = 16;
        ctx.shadowOffsetY = 4;
        rrPath(ctx, x, y, w, h, r || 16);
        ctx.fillStyle = C.paper;
        ctx.fill();
        ctx.restore();
        rrPath(ctx, x, y, w, h, r || 16);
        ctx.strokeStyle = C.line;
        ctx.lineWidth = 1;
        ctx.stroke();
      };

      const drawPill = (x, y, text, bg, fg, fontStr, h) => {
        const ph = h || 24;
        ctx.font = fontStr || ('600 12px ' + fontSans);
        const pw = ctx.measureText(text).width + 18;
        rrPath(ctx, x, y, pw, ph, 7);
        ctx.fillStyle = bg;
        ctx.fill();
        ctx.fillStyle = fg;
        ctx.textBaseline = 'middle';
        ctx.fillText(text, x + 9, y + ph / 2 + 0.5);
        ctx.textBaseline = 'alphabetic';
        return pw;
      };

      const fitText = (text, maxW, fontStr) => {
        ctx.font = fontStr;
        if (ctx.measureText(text).width <= maxW) return text;
        let out = text;
        while (out.length > 3 && ctx.measureText(out + '…').width > maxW) {
          out = out.slice(0, -1);
        }
        return out + '…';
      };

      const streamImg = await loadShareStreamImage();

      // Background
      ctx.fillStyle = C.bg;
      ctx.fillRect(0, 0, W, H);

      // ===== HEADER =====
      const drawPane = (ox, oy, sc) => {
        ctx.beginPath();
        ctx.moveTo(ox + (64.5 - 52) * sc, oy + (356.4 - 52) * sc);
        ctx.lineTo(ox + (122.5 - 52) * sc, oy + (189.6 - 52) * sc);
        ctx.quadraticCurveTo(ox + (131 - 52) * sc, oy + (165 - 52) * sc, ox + (154.8 - 52) * sc, oy + (154.6 - 52) * sc);
        ctx.lineTo(ox + (357.2 - 52) * sc, oy + (66.4 - 52) * sc);
        ctx.quadraticCurveTo(ox + (381 - 52) * sc, oy + (56 - 52) * sc, ox + (372.5 - 52) * sc, oy + (80.6 - 52) * sc);
        ctx.lineTo(ox + (314.5 - 52) * sc, oy + (247.4 - 52) * sc);
        ctx.quadraticCurveTo(ox + (306 - 52) * sc, oy + (272 - 52) * sc, ox + (282.2 - 52) * sc, oy + (282.4 - 52) * sc);
        ctx.lineTo(ox + (79.8 - 52) * sc, oy + (370.6 - 52) * sc);
        ctx.quadraticCurveTo(ox + (56 - 52) * sc, oy + (381 - 52) * sc, ox + (64.5 - 52) * sc, oy + (356.4 - 52) * sc);
        ctx.closePath();
      };
      const logoSc = 32 / 408;
      drawPane(PAD, 18, logoSc);
      ctx.fillStyle = isDark ? '#cbd5e1' : '#1e2c42';
      ctx.fill();
      ctx.save();
      drawPane(PAD + 75 * logoSc, 18 + 75 * logoSc, logoSc);
      ctx.fillStyle = '#0baa86';
      ctx.fill();
      ctx.clip();
      drawPane(PAD, 18, logoSc);
      ctx.fillStyle = 'rgba(122, 247, 232, 0.45)';
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = C.ink;
      ctx.font = '700 19px ' + fontSans;
      ctx.fillText('AirBrowse', PAD + 42, 36);
      ctx.fillStyle = C.subtle;
      ctx.font = '12.5px ' + fontSans;
      ctx.fillText(isZh ? '低上下文浏览器 MCP · 真实收益报告' : 'Low-Context Browser MCP · Savings Report', PAD + 42, 53);

      const provText = decisionOn
        ? (latestEnv ? (latestEnv.provider + ' / ' + latestEnv.model) : 'google / gemini-decision-1')
        : (isZh ? '双层模式 · 免密钥' : '2-Layer Mode · Zero-Key');
      ctx.font = '600 12px ' + fontMono;
      const provW = ctx.measureText(provText).width + 20;
      drawPill(W - PAD - provW, 22, provText, C.emeraldSoft, C.emeraldInk, '600 12px ' + fontMono, 28);

      // ===== ROW 1: FAITHFUL ab-design HERO CARD (1:1 STREAM ARTWORK + 3 PILLARS) =====
      const r1Y = 68;
      const r1TopH = 176;
      const r1BotH = 108;
      const r1H = r1TopH + r1BotH;
      const rW = W - PAD * 2;

      drawCard(PAD, r1Y, rW, r1H, 16);

      ctx.save();
      rrPath(ctx, PAD, r1Y, rW, r1TopH, [16, 16, 0, 0]);
      ctx.clip();
      const navyGrad = ctx.createLinearGradient(PAD, r1Y, PAD + rW, r1Y + r1TopH * 0.45);
      navyGrad.addColorStop(0.10, C.navy);
      navyGrad.addColorStop(0.73, C.navy2);
      navyGrad.addColorStop(1.00, C.navy);
      ctx.fillStyle = navyGrad;
      ctx.fillRect(PAD, r1Y, rW, r1TopH);

      const sheenG = ctx.createRadialGradient(PAD + rW * 0.71, r1Y + r1TopH * 0.87, 10, PAD + rW * 0.71, r1Y + r1TopH * 0.87, rW * 0.42);
      sheenG.addColorStop(0, 'rgba(1, 252, 212, 0.14)');
      sheenG.addColorStop(1, 'rgba(1, 252, 212, 0)');
      ctx.fillStyle = sheenG;
      ctx.fillRect(PAD, r1Y, rW, r1TopH);

      const streamW = Math.round(rW * 0.75);
      const streamX = PAD + rW - streamW;
      const off = document.createElement('canvas');
      off.width = streamW * scale;
      off.height = r1TopH * scale;
      const octx = off.getContext('2d');
      octx.scale(scale, scale);

      if (streamImg && streamImg.naturalWidth > 0) {
        octx.drawImage(streamImg, 0, 0, streamW, r1TopH);
      } else {
        const sx = streamW / 920;
        const sy = r1TopH / 190;
        const mx = (v) => v * sx;
        const my = (v) => v * sy;
        const lerp = (a, b, f) => a + (b - a) * f;
        octx.strokeStyle = 'rgba(152, 248, 255, 0.08)';
        octx.lineWidth = 1;
        for (let gx = 0; gx <= 920; gx += 42) {
          octx.beginPath(); octx.moveTo(mx(gx), 0); octx.lineTo(mx(gx), r1TopH); octx.stroke();
        }
        for (let gy = 0; gy <= 190; gy += 38) {
          octx.beginPath(); octx.moveTo(0, my(gy)); octx.lineTo(streamW, my(gy)); octx.stroke();
        }
        const grad0 = octx.createLinearGradient(0, 0, streamW, 0);
        grad0.addColorStop(0, 'rgba(2, 231, 187, 0)');
        grad0.addColorStop(0.32, '#02e7bb');
        grad0.addColorStop(0.63, '#69ffdf');
        grad0.addColorStop(1, 'rgba(2, 231, 187, 0.46)');
        const grad1 = octx.createLinearGradient(0, 0, streamW, 0);
        grad1.addColorStop(0, 'rgba(83, 135, 255, 0)');
        grad1.addColorStop(0.32, '#5387ff');
        grad1.addColorStop(0.63, '#98f8ff');
        grad1.addColorStop(1, 'rgba(83, 135, 255, 0.46)');
        for (let i = 0; i <= 36; i++) {
          const f = i / 36;
          const bell = 0.20 + 0.50 * Math.sin(Math.PI * f);
          const lw = (i % 9 === 0) ? 1.38 : 0.82;
          const r0_y0 = lerp(184, 12, f), r0_c1y = lerp(200, -57, f), r0_c2y = lerp(-100, 214, f), r0_p1y = lerp(82, 106, f);
          const r0_c3y = lerp(186, 150, f), r0_c4y = lerp(199, -66, f), r0_p2y = lerp(70, 144, f);
          const r0_c5x = 2 * 703 - 551, r0_c5y = 2 * r0_p2y - r0_c4y, r0_c6y = lerp(40, 284, f), r0_p3y = lerp(8, 144, f);
          octx.save();
          octx.globalAlpha = bell; octx.strokeStyle = grad0; octx.lineWidth = lw;
          octx.beginPath(); octx.moveTo(mx(-10), my(r0_y0));
          octx.bezierCurveTo(mx(170), my(r0_c1y), mx(200), my(r0_c2y), mx(352), my(r0_p1y));
          octx.bezierCurveTo(mx(485), my(r0_c3y), mx(551), my(r0_c4y), mx(703), my(r0_p2y));
          octx.bezierCurveTo(mx(r0_c5x), my(r0_c5y), mx(846), my(r0_c6y), mx(944), my(r0_p3y));
          octx.stroke(); octx.restore();

          const r1_y0 = lerp(126, 54, f), r1_c1y = lerp(94, 217, f), r1_c2y = lerp(4, 175, f), r1_p1y = lerp(87, 109, f);
          const r1_c3x = 2 * 350 - 212, r1_c3y = 2 * r1_p1y - r1_c2y, r1_c4y = lerp(208, -13, f), r1_p2y = lerp(110, 84, f);
          const r1_c5x = 2 * 650 - 502, r1_c5y = 2 * r1_p2y - r1_c4y, r1_c6y = lerp(51, 175, f), r1_p3y = lerp(166, -36, f);
          octx.save();
          octx.globalAlpha = bell; octx.strokeStyle = grad1; octx.lineWidth = lw;
          octx.beginPath(); octx.moveTo(mx(-10), my(r1_y0));
          octx.bezierCurveTo(mx(150), my(r1_c1y), mx(212), my(r1_c2y), mx(350), my(r1_p1y));
          octx.bezierCurveTo(mx(r1_c3x), my(r1_c3y), mx(502), my(r1_c4y), mx(650), my(r1_p2y));
          octx.bezierCurveTo(mx(r1_c5x), my(r1_c5y), mx(792), my(r1_c6y), mx(940), my(r1_p3y));
          octx.stroke(); octx.restore();
        }
      }

      octx.globalCompositeOperation = 'destination-in';
      const fadeM = octx.createLinearGradient(0, 0, streamW, 0);
      fadeM.addColorStop(0, 'rgba(0,0,0,0)');
      fadeM.addColorStop(0.26, 'rgba(0,0,0,1)');
      fadeM.addColorStop(1, 'rgba(0,0,0,1)');
      octx.fillStyle = fadeM;
      octx.fillRect(0, 0, streamW, r1TopH);

      ctx.drawImage(off, streamX, r1Y, streamW, r1TopH);
      ctx.restore();

      const drawBoltIcon = (ix, iy, sz, color) => {
        ctx.save();
        ctx.translate(ix, iy);
        const k = sz / 24;
        ctx.scale(k, k);
        ctx.beginPath();
        ctx.moveTo(13, 2); ctx.lineTo(3, 14); ctx.lineTo(12, 14); ctx.lineTo(11, 22); ctx.lineTo(21, 10); ctx.lineTo(12, 10); ctx.closePath();
        ctx.strokeStyle = color; ctx.lineWidth = 2.2; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        ctx.stroke();
        ctx.restore();
      };
      const drawLayersIcon = (ix, iy, sz, color) => {
        ctx.save();
        ctx.translate(ix, iy);
        const k = sz / 24;
        ctx.scale(k, k);
        ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(2, 7); ctx.lineTo(12, 2); ctx.lineTo(22, 7); ctx.lineTo(12, 12); ctx.closePath();
        ctx.moveTo(2, 12); ctx.lineTo(12, 17); ctx.lineTo(22, 12);
        ctx.moveTo(2, 17); ctx.lineTo(12, 22); ctx.lineTo(22, 17);
        ctx.stroke();
        ctx.restore();
      };
      const drawSwapIcon = (ix, iy, sz, color) => {
        ctx.save();
        ctx.translate(ix, iy);
        const k = sz / 24;
        ctx.scale(k, k);
        ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(4, 10); ctx.lineTo(4, 7); ctx.quadraticCurveTo(4, 5, 6, 5); ctx.lineTo(20, 5);
        ctx.moveTo(16, 1); ctx.lineTo(20, 5); ctx.lineTo(16, 9);
        ctx.moveTo(20, 14); ctx.lineTo(20, 17); ctx.quadraticCurveTo(20, 19, 18, 19); ctx.lineTo(4, 19);
        ctx.moveTo(8, 15); ctx.lineTo(4, 19); ctx.lineTo(8, 23);
        ctx.stroke();
        ctx.restore();
      };

      // Top Navy Hero Typography (fully expanded integer, no M/K suffix)
      drawBoltIcon(PAD + 32, r1Y + 25, 16, C.mint);
      ctx.fillStyle = C.pale;
      ctx.font = '600 14.5px ' + fontSans;
      ctx.fillText(L.kpiTokens || (isZh ? '累计节省' : 'Total Saved'), PAD + 54, r1Y + 39);

      const savedTokShare = Math.max(0, Number(s.estimatedSavedMainTokens) || 0);
      const heroTokensStr = fmtGroupedInt(savedTokShare);
      let heroFs = 54;
      ctx.font = '700 ' + heroFs + 'px ' + fontSans;
      while (ctx.measureText(heroTokensStr).width > rW * 0.56 && heroFs > 32) {
        heroFs -= 2;
        ctx.font = '700 ' + heroFs + 'px ' + fontSans;
      }
      ctx.fillStyle = C.light;
      ctx.fillText(heroTokensStr, PAD + 32, r1Y + 112);
      const heroNumW = ctx.measureText(heroTokensStr).width;
      ctx.fillStyle = C.mint;
      ctx.font = '500 17px ' + fontMono;
      ctx.fillText('tokens', PAD + 32 + heroNumW + 12, r1Y + 110);

      if (savedTokShare > 0) {
        const estAmtShare = (savedTokShare / 1000000) * (isZh ? 21 : 3);
        const anchorText = estAmtShare < 0.01 ? L.heroCostAnchorSmall : L.heroCostAnchor(estAmtShare.toFixed(2));
        ctx.fillStyle = C.pale;
        ctx.font = '400 13px ' + fontSans;
        ctx.fillText(anchorText, PAD + 32, r1Y + 148);
      }

      // Bottom 3 Crisp Pillars
      const pY = r1Y + r1TopH;
      const pW = rW / 3;
      [1, 2].forEach((idx) => {
        const dx = PAD + pW * idx;
        ctx.beginPath();
        ctx.moveTo(dx, pY + 16);
        ctx.lineTo(dx, pY + r1BotH - 16);
        ctx.strokeStyle = C.line;
        ctx.lineWidth = 1;
        ctx.stroke();
      });

      // Pillar 1: Local DOM Distillation
      const p1x = PAD + 26;
      const payloadPct = Math.max(0, Math.min(100, Number(s.payloadReductionPct) || 0));
      const pct1Dec = payloadPct.toFixed(1) + '%';
      drawLayersIcon(p1x, pY + 16, 15, C.accent);
      ctx.fillStyle = C.muted;
      ctx.font = '600 13.5px ' + fontSans;
      ctx.fillText(L.kpiPayload, p1x + 21, pY + 29);
      ctx.fillStyle = C.ink;
      ctx.font = '700 29px ' + fontSans;
      ctx.fillText(pct1Dec, p1x, pY + 67);
      const pctW = ctx.measureText(pct1Dec).width;
      ctx.fillStyle = C.emeraldInk;
      ctx.font = '600 12px ' + fontSans;
      ctx.fillText(fitText(L.kpiSavedBytes(fmtBytes(s.totalSavedBytes || 0)), pW - pctW - 110, '600 12px ' + fontSans), p1x + pctW + 10, pY + 64);
      ctx.fillStyle = C.subtle;
      ctx.font = '12px ' + fontMono;
      ctx.fillText(fitText(L.kpiPayloadSub(fmtBytes(s.totalRawSnapshotBytes || 0), fmtBytes(s.totalReturnedBytes || 0)), pW - 44, '12px ' + fontMono), p1x, pY + 91);

      const rCx = PAD + pW - 44, rCy = pY + 52, rRad = 23;
      ctx.beginPath(); ctx.arc(rCx, rCy, rRad, 0, Math.PI * 2);
      ctx.strokeStyle = C.track; ctx.lineWidth = 5.5; ctx.stroke();
      ctx.beginPath(); ctx.arc(rCx, rCy, rRad, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (payloadPct / 100));
      ctx.strokeStyle = C.emerald; ctx.lineWidth = 5.5; ctx.lineCap = 'round'; ctx.stroke();
      ctx.fillStyle = C.ink; ctx.font = '700 11px ' + fontMono; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(Math.round(payloadPct) + '%', rCx, rCy + 0.5); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';

      // Pillar 2: Main AI Turns Saved
      const p2x = PAD + pW + 26;
      const savedTurns = Number(s.savedMainModelTurns) || 0;
      const turnsRedPct = Number(s.turnsReductionPct) || 0;
      drawSwapIcon(p2x, pY + 16, 15, C.indigo);
      ctx.fillStyle = C.muted;
      ctx.font = '600 13.5px ' + fontSans;
      ctx.fillText(L.kpiTurns, p2x + 21, pY + 29);
      ctx.fillStyle = C.ink;
      ctx.font = '700 29px ' + fontSans;
      const turnsText = fmtGroupedInt(savedTurns) + (L.kpiTurnsUnit ? ' ' + L.kpiTurnsUnit : '');
      ctx.fillText(turnsText, p2x, pY + 67);
      const tW = ctx.measureText(turnsText).width;
      drawPill(p2x + tW + 10, pY + 46, '-' + turnsRedPct + '%', C.irisBg, C.indigoInk, '600 12px ' + fontMono, 22);
      ctx.fillStyle = C.subtle;
      ctx.font = '12px ' + fontSans;
      ctx.fillText(fitText(L.kpiTurnsSub(savedTurns, (s.multiStepCalls ?? s.totalCalls) || 0, s.baselineTurns || 0), pW - 44, '12px ' + fontSans), p2x, pY + 91);

      ctx.beginPath();
      const spX = PAD + pW * 2 - 110;
      [[0, 20], [22, 16], [44, 13], [66, 8], [86, 3]].forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(spX + pt[0], pY + 38 + pt[1]);
        else ctx.lineTo(spX + pt[0], pY + 38 + pt[1]);
      });
      ctx.strokeStyle = C.indigo; ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.stroke();
      ctx.beginPath(); ctx.arc(spX + 86, pY + 41, 3.2, 0, Math.PI * 2); ctx.fillStyle = C.indigo; ctx.fill();

      // Pillar 3: Deterministic Fast-Path (0-AI)
      const p3x = PAD + pW * 2 + 26;
      const detRate = Math.max(0, Math.min(100, Number(s.deterministicRatePct) || 0));
      drawBoltIcon(p3x, pY + 16, 15, C.accent);
      ctx.fillStyle = C.muted;
      ctx.font = '600 13.5px ' + fontSans;
      ctx.fillText(L.kpiFastpath, p3x + 21, pY + 29);
      ctx.fillStyle = C.ink;
      ctx.font = '700 29px ' + fontSans;
      const detStr = detRate.toFixed(1) + '%';
      ctx.fillText(detStr, p3x, pY + 67);
      const fW = ctx.measureText(detStr).width;
      const detStepsBadge = L.kpiFastpathSteps(s.deterministicSteps || 0, s.totalSteps || 0);
      drawPill(p3x + fW + 10, pY + 46, detStepsBadge, C.emeraldSoft, C.emeraldInk, '600 11.5px ' + fontMono, 22);
      const p3Sub = decisionOn
        ? L.kpiFastpathSub(fmtGroupedInt(s.deterministicSteps || 0))
        : L.kpiFastpathSubTwoLayer;
      ctx.fillStyle = C.subtle;
      ctx.font = '12px ' + fontSans;
      ctx.fillText(fitText(p3Sub, pW - 44, '12px ' + fontSans), p3x, pY + 91);

      const sbX = PAD + rW - 108, sbY = pY + 24, sbW = 82;
      rrPath(ctx, sbX, sbY, sbW, 6, 3);
      ctx.fillStyle = C.indigo; ctx.fill();
      rrPath(ctx, sbX, sbY, Math.max(4, sbW * (detRate / 100)), 6, 3);
      ctx.fillStyle = C.emerald; ctx.fill();

      // ===== ROW 2: 3-STAGE EXECUTION & SAVINGS PIPELINE =====
      const r2Y = r1Y + r1H + GAP;
      const r2H = 222;
      drawCard(PAD, r2Y, rW, r2H, 16);

      ctx.fillStyle = C.ink;
      ctx.font = '700 16px ' + fontSans;
      ctx.fillText(isZh ? '任务执行与降本全链路' : 'End-to-End Execution & Savings Pipeline', PAD + 24, r2Y + 32);
      ctx.fillStyle = C.subtle;
      ctx.font = '12.5px ' + fontSans;
      ctx.fillText(
        isZh ? '按一次任务的真实流转顺序：主 AI 打包下发 → 本地蒸馏与分流 → 精简回执交回' : 'Real execution order: Main AI batching → Local distill & routing → Compact receipt',
        PAD + 24,
        r2Y + 52
      );

      const b2Text = L.funnelBadgeTurns(turnsRedPct);
      ctx.font = '600 12px ' + fontSans;
      const b2W = ctx.measureText(b2Text).width + 18;
      drawPill(PAD + rW - 24 - b2W, r2Y + 20, b2Text, C.irisBg, C.indigoInk, '600 12px ' + fontSans, 24);
      const b1Text = L.funnelBadgeNoise(payloadPct.toFixed(1));
      const b1W = ctx.measureText(b1Text).width + 18;
      drawPill(PAD + rW - 24 - b2W - 8 - b1W, r2Y + 20, b1Text, C.emeraldSoft, C.emeraldInk, '600 12px ' + fontSans, 24);

      ctx.beginPath();
      ctx.moveTo(PAD + 24, r2Y + 68);
      ctx.lineTo(PAD + rW - 24, r2Y + 68);
      ctx.strokeStyle = C.line;
      ctx.lineWidth = 1;
      ctx.stroke();

      const innerW = rW - 48;
      const arrowW = 42;
      const stW = (innerW - arrowW * 2) / 3;
      const stY = r2Y + 86;

      const drawStageBadge = (x, y, num, title, bg, fg) => {
        rrPath(ctx, x, y, 28, 22, 6);
        ctx.fillStyle = bg; ctx.fill();
        ctx.fillStyle = fg; ctx.font = '700 11.5px ' + fontMono; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(num, x + 14, y + 11.5);
        ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
        ctx.fillStyle = C.ink; ctx.font = '650 14.5px ' + fontSans;
        ctx.fillText(title, x + 36, y + 16);
      };

      const drawProgress = (x, y, w, ratio, color) => {
        rrPath(ctx, x, y, w, 6, 3);
        ctx.fillStyle = C.track; ctx.fill();
        rrPath(ctx, x, y, Math.max(6, w * Math.max(0, Math.min(1, ratio))), 6, 3);
        ctx.fillStyle = color; ctx.fill();
      };

      const drawStageArrow = (cx) => {
        ctx.beginPath();
        ctx.moveTo(cx, stY + 28);
        ctx.lineTo(cx, r2Y + r2H - 18);
        ctx.strokeStyle = C.line; ctx.lineWidth = 1; ctx.stroke();
        ctx.fillStyle = C.accent; ctx.font = '700 16px ' + fontSans; ctx.textAlign = 'center';
        ctx.fillText('→', cx, stY + 16);
        ctx.textAlign = 'left';
      };

      // Metrics for 3-stage pipeline
      const baseCalls = s.baselineTurns || 0;
      const actualCalls = s.multiStepCalls || 0;
      const pctCalls = baseCalls > 0 ? Math.min(100, (actualCalls / baseCalls) * 100) : 0;
      const rawTokRaw = Math.round((s.totalRawSnapshotBytes || 0) / 4);
      const retTok = Math.max(0, Math.round((s.totalReturnedBytes || 0) / 4));
      const distillTokRaw = Math.max(0, s.totalDistilledTokens || s.totalDecisionInputTokens || 0);
      const distillTok = rawTokRaw > 0
        ? Math.min(Math.max(retTok, rawTokRaw), Math.max(retTok, distillTokRaw))
        : 0;
      const useM = rawTokRaw >= 1000000;
      const fmtU = (n) => n === 0 ? '0' : (useM ? (n / 1000000).toFixed(2) + 'M' : (n / 1000).toFixed(1) + 'K');
      const pctDistill = rawTokRaw > 0 ? Math.min(100, (distillTok / rawTokRaw) * 100) : 0;
      const pctRet = rawTokRaw > 0 ? Math.min(100, (retTok / rawTokRaw) * 100) : 0;
      const filteredPct = Math.max(0, 100 - pctDistill).toFixed(1);
      const aiCalls = decisionOn
        ? Math.min(actualCalls, s.multiStepAiCalls || 0)
        : Math.min(actualCalls, s.multiStepAgentHandoffCalls || 0);
      const detCalls = decisionOn
        ? (s.multiStepDeterministicCalls ?? Math.max(0, actualCalls - aiCalls))
        : Math.max(0, actualCalls - aiCalls);
      const detCallPct = actualCalls > 0 ? (detCalls / actualCalls) * 100 : 0;
      const aiCallPct = actualCalls > 0 ? (aiCalls / actualCalls) * 100 : 0;
      const multiDecisionTok = s.multiStepDecisionInputTokens ?? s.totalDecisionInputTokens ?? 0;

      // Stage 01
      const s1x = PAD + 24;
      drawStageBadge(s1x, stY, '01', isZh ? '主 AI 打包下发' : 'Main AI Batching', C.emeraldSoft, C.emeraldInk);
      ctx.fillStyle = C.muted; ctx.font = '12.5px ' + fontSans;
      ctx.fillText(isZh ? '单步逐轮基线' : 'Single-step baseline', s1x, stY + 46);
      ctx.fillStyle = C.ink; ctx.font = '600 12.5px ' + fontMono; ctx.textAlign = 'right';
      ctx.fillText(fmtGroupedInt(baseCalls) + (isZh ? ' 次' : ''), s1x + stW, stY + 46); ctx.textAlign = 'left';
      drawProgress(s1x, stY + 54, stW, baseCalls > 0 ? 1.0 : 0, C.baseBar);

      ctx.fillStyle = C.muted; ctx.font = '12.5px ' + fontSans;
      ctx.fillText(isZh ? 'AirBrowse 多步合并' : 'AirBrowse batched', s1x, stY + 82);
      ctx.fillStyle = C.emeraldInk; ctx.font = '700 12.5px ' + fontMono; ctx.textAlign = 'right';
      ctx.fillText(fmtGroupedInt(actualCalls) + (isZh ? ' 次' : '') + ' (' + pctCalls.toFixed(1) + '%)', s1x + stW, stY + 82); ctx.textAlign = 'left';
      drawProgress(s1x, stY + 90, stW, pctCalls / 100, C.emerald);

      ctx.fillStyle = C.subtle; ctx.font = '12px ' + fontSans;
      ctx.fillText(
        fitText(
          isZh ? ('一次下发多步，直接省下 ' + fmtGroupedInt(savedTurns) + ' 轮主 AI 往返') : ('Saves ' + fmtGroupedInt(savedTurns) + ' Main AI round-trips'),
          stW,
          '12px ' + fontSans
        ),
        s1x,
        stY + 120
      );

      drawStageArrow(s1x + stW + arrowW / 2);

      // Stage 02
      const s2x = s1x + stW + arrowW;
      drawStageBadge(s2x, stY, '02', isZh ? '本地蒸馏与分流' : 'Local Distill & Route', C.irisBg, C.indigoInk);
      ctx.fillStyle = C.muted; ctx.font = '12.5px ' + fontSans;
      ctx.fillText(isZh ? '原始网页载荷 → 蒸馏后' : 'Raw DOM → Distilled', s2x, stY + 46);
      ctx.fillStyle = C.ink; ctx.font = '600 12.5px ' + fontMono; ctx.textAlign = 'right';
      ctx.fillText(fmtU(rawTokRaw) + ' → ' + fmtU(distillTok), s2x + stW, stY + 46); ctx.textAlign = 'left';
      drawProgress(s2x, stY + 54, stW, Math.max(0.03, pctDistill / 100), C.emerald);

      ctx.fillStyle = C.muted; ctx.font = '12.5px ' + fontSans;
      ctx.fillText(isZh ? '● 确定性直通（零 AI）' : '● Deterministic (0-AI)', s2x, stY + 84);
      ctx.fillStyle = C.emeraldInk; ctx.font = '700 12.5px ' + fontMono; ctx.textAlign = 'right';
      ctx.fillText(fmtGroupedInt(detCalls) + (isZh ? ' 次 · ' : ' · ') + detCallPct.toFixed(1) + '%', s2x + stW, stY + 84); ctx.textAlign = 'left';

      ctx.fillStyle = C.muted; ctx.font = '12.5px ' + fontSans;
      ctx.fillText(decisionOn ? (isZh ? '● 判断型 AI 兜底' : '● Decision AI Fallback') : (isZh ? '● 交回主 AI 处理' : '● Main AI Handoff'), s2x, stY + 104);
      ctx.fillStyle = C.indigoInk; ctx.font = '600 12.5px ' + fontMono; ctx.textAlign = 'right';
      ctx.fillText(
        decisionOn
          ? (fmtGroupedInt(aiCalls) + (isZh ? ' 次 · ' : ' · ') + fmtK(multiDecisionTok) + ' tok')
          : (fmtGroupedInt(aiCalls) + (isZh ? ' 次 · ' : ' · ') + aiCallPct.toFixed(1) + '%'),
        s2x + stW,
        stY + 104
      );
      ctx.textAlign = 'left';

      ctx.fillStyle = C.subtle; ctx.font = '12px ' + fontSans;
      ctx.fillText(
        fitText(
          isZh ? ('本地过滤 ' + filteredPct + '% 无关节点，' + detCallPct.toFixed(1) + '% 全程零 AI') : (filteredPct + '% DOM noise stripped locally'),
          stW,
          '12px ' + fontSans
        ),
        s2x,
        stY + 124
      );

      drawStageArrow(s2x + stW + arrowW / 2);

      // Stage 03
      const s3x = s2x + stW + arrowW;
      drawStageBadge(s3x, stY, '03', isZh ? '精简结果回执' : 'Compact Receipt', C.emeraldSoft, C.emeraldInk);
      const retStr = fmtU(retTok);
      ctx.fillStyle = C.ink; ctx.font = '700 28px ' + fontSans;
      ctx.fillText(retStr, s3x, stY + 62);
      const fNumW = ctx.measureText(retStr).width;
      ctx.fillStyle = C.subtle; ctx.font = '600 13px ' + fontMono;
      ctx.fillText('tokens', s3x + fNumW + 6, stY + 60);
      const retPillStr = pctRet.toFixed(1) + '%';
      ctx.font = '700 12px ' + fontMono;
      const retPillW = ctx.measureText(retPillStr).width + 18;
      drawPill(s3x + stW - retPillW, stY + 38, retPillStr, C.emeraldSoft, C.emeraldInk, '700 12px ' + fontMono, 24);

      drawProgress(s3x, stY + 80, stW, Math.max(0.02, pctRet / 100), C.emerald);
      ctx.fillStyle = C.muted; ctx.font = '12.5px ' + fontSans;
      ctx.fillText(
        fitText(
          isZh ? ('主 AI 实际输入仅占原始网页的 ' + pctRet.toFixed(1) + '%') : ('Only ' + pctRet.toFixed(1) + '% of raw page reaches Main AI'),
          stW,
          '12.5px ' + fontSans
        ),
        s3x,
        stY + 106
      );
      ctx.fillStyle = C.emeraldInk; ctx.font = '600 12px ' + fontSans;
      ctx.fillText(
        fitText(
          isZh ? ('净拦截 ' + fmtU(savedTokShare) + ' tokens 无效上下文') : ('Net ' + fmtU(savedTokShare) + ' noisy tokens blocked'),
          stW,
          '600 12px ' + fontSans
        ),
        s3x,
        stY + 124
      );

      // ===== ROW 3: CLEAN 15-DAY TREND CHART =====
      const r3Y = r2Y + r2H + GAP;
      const r3H = 240;
      drawCard(PAD, r3Y, rW, r3H, 16);

      const series = (latestSeries || []).slice(-15);
      const periodBytes = series.reduce((acc, p) => acc + (p.savedBytes || 0), 0);
      const periodCalls = series.reduce((acc, p) => acc + (p.calls || 0), 0);

      ctx.fillStyle = C.ink;
      ctx.font = '700 15.5px ' + fontSans;
      ctx.fillText(isZh ? '近 15 天载荷拦截与调用趋势' : '15-Day Payload Saved & Calls Trend', PAD + 24, r3Y + 30);
      ctx.fillStyle = C.subtle;
      ctx.font = '12.5px ' + fontSans;
      ctx.fillText(
        isZh
          ? ('周期累计拦截 ' + fmtBytes(periodBytes) + ' (~' + fmtK(Math.round(periodBytes / 4)) + ' tokens) · 共 ' + fmtGroupedInt(periodCalls) + ' 次')
          : ('Period saved ' + fmtBytes(periodBytes) + ' (~' + fmtK(Math.round(periodBytes / 4)) + ' tokens) · ' + fmtGroupedInt(periodCalls) + ' calls'),
        PAD + 24,
        r3Y + 49
      );

      const legX = PAD + rW - 24;
      ctx.font = '12px ' + fontSans;
      const l2 = isZh ? '调用次数' : 'Calls';
      const l1 = isZh ? '拦截载荷' : 'Saved Payload';
      const l2W = ctx.measureText(l2).width;
      ctx.fillStyle = C.muted; ctx.textAlign = 'right';
      ctx.fillText(l2, legX, r3Y + 30);
      ctx.beginPath(); ctx.arc(legX - l2W - 9, r3Y + 26, 4, 0, Math.PI * 2); ctx.fillStyle = C.indigo; ctx.fill();
      const l1End = legX - l2W - 26;
      const l1W = ctx.measureText(l1).width;
      ctx.fillStyle = C.muted; ctx.fillText(l1, l1End, r3Y + 30);
      ctx.beginPath(); ctx.arc(l1End - l1W - 9, r3Y + 26, 4, 0, Math.PI * 2); ctx.fillStyle = C.emerald; ctx.fill();
      ctx.textAlign = 'left';

      const gx = PAD + 74, gy = r3Y + 68, gw = rW - 104, gh = 136;
      const maxBytes = Math.max(1024, ...series.map((p) => p.savedBytes || 0));
      const maxCalls = Math.max(1, ...series.map((p) => p.calls || 0));
      [0, 0.5, 1].forEach((ratio) => {
        const yy = gy + gh - ratio * gh;
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.beginPath(); ctx.moveTo(gx, yy); ctx.lineTo(gx + gw, yy);
        ctx.strokeStyle = C.line; ctx.lineWidth = 1; ctx.stroke();
        ctx.restore();
        ctx.fillStyle = C.subtle; ctx.font = '11px ' + fontMono; ctx.textAlign = 'right';
        ctx.fillText(ratio === 0 ? '0' : fmtBytes(maxBytes * ratio), gx - 10, yy + 4);
        ctx.textAlign = 'left';
      });

      const stepX = gw / Math.max(1, series.length);
      const barW = Math.max(10, Math.min(24, stepX * 0.44));
      const pts = [];
      series.forEach((p, idx) => {
        const cx = gx + stepX * idx + stepX / 2;
        const bh = ((p.calls || 0) / maxCalls) * (gh * 0.78);
        if (bh > 0) {
          rrPath(ctx, cx - barW / 2, gy + gh - bh, barW, bh, [4, 4, 0, 0]);
          ctx.fillStyle = isDark ? 'rgba(135, 155, 255, 0.45)' : 'rgba(104, 123, 224, 0.45)';
          ctx.fill();
        }
        if ((p.savedBytes || 0) > 0) {
          pts.push({ x: cx, y: gy + gh - ((p.savedBytes || 0) / maxBytes) * gh });
        }
        if (idx % 3 === 0 || idx === series.length - 1) {
          ctx.fillStyle = C.subtle; ctx.font = '11px ' + fontMono; ctx.textAlign = 'center';
          ctx.fillText(p.label, cx, gy + gh + 20);
          ctx.textAlign = 'left';
        }
      });

      if (pts.length > 0) {
        if (pts.length > 1) {
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(pts[0].x, gy + gh);
          pts.forEach((pt) => ctx.lineTo(pt.x, pt.y));
          ctx.lineTo(pts[pts.length - 1].x, gy + gh);
          ctx.closePath();
          const areaG = ctx.createLinearGradient(0, gy, 0, gy + gh);
          areaG.addColorStop(0, isDark ? 'rgba(54, 220, 177, 0.24)' : 'rgba(11, 170, 134, 0.18)');
          areaG.addColorStop(1, 'rgba(11, 170, 134, 0.01)');
          ctx.fillStyle = areaG;
          ctx.fill();
          ctx.restore();

          ctx.beginPath();
          pts.forEach((pt, idx) => { if (idx === 0) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y); });
          ctx.strokeStyle = C.emerald; ctx.lineWidth = 2.4; ctx.stroke();
        }
        pts.forEach((pt) => {
          ctx.beginPath(); ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2);
          ctx.fillStyle = C.dotFill; ctx.fill();
          ctx.strokeStyle = C.emerald; ctx.lineWidth = 2.2; ctx.stroke();
        });
      }

      // ===== FOOTER =====
      const footY = H - 22;
      ctx.fillStyle = C.subtle;
      ctx.font = '12px ' + fontSans;
      ctx.fillText(
        (isZh ? '由 AirBrowse 本地统计生成（零隐私正文落盘）· ' : 'Generated locally by AirBrowse (zero page content stored) · ') +
          new Date().toISOString().slice(0, 10),
        PAD,
        footY
      );
      const ghDisplay = (ABOUT_LINKS.githubRepo || 'https://github.com/aquelity/AirBrowse').replace('https://', '').replace('http://', '');
      ctx.fillStyle = C.ink;
      ctx.font = '600 12.5px ' + fontMono;
      ctx.textAlign = 'right';
      ctx.fillText('GitHub · ' + ghDisplay, W - PAD, footY);
      ctx.textAlign = 'left';

      canvas.toBlob((blob) => {
        if (!blob) return;
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'airbrowse-savings-' + new Date().toISOString().slice(0, 10) + '.png';
        a.click();
        URL.revokeObjectURL(a.href);
        showToast(t().toastExportedPng, 'ok');
      }, 'image/png');
    }

    document.getElementById('tab-dashboard').onclick = () => switchTab('dashboard');
    document.getElementById('tab-settings').onclick = () => switchTab('settings');
    document.getElementById('tab-mcp').onclick = () => switchTab('mcp');
    document.getElementById('tab-system').onclick = () => switchTab('system');
    const tabGuideBtn = document.getElementById('tab-guide');
    if (tabGuideBtn) tabGuideBtn.onclick = () => switchTab('guide');
    document.getElementById('btn-goto-settings').onclick = () => switchTab('settings');
    document.getElementById('btn-empty-setup').onclick = () => {
      const target = document.getElementById('btn-empty-setup').dataset.target || 'settings';
      switchTab(target);
    };
    document.getElementById('btn-empty-refresh').onclick = () => loadStatsData();
    document.getElementById('btn-onb-step-1').onclick = () => switchTab('settings');
    document.getElementById('btn-onb-step-2').onclick = () => switchTab('mcp');
    document.getElementById('btn-empty-demo').onclick = async () => {
      const btn = document.getElementById('btn-empty-demo');
      const statusEl = document.getElementById('empty-demo-status');
      const L = t();
      btn.disabled = true;
      btn.textContent = L.onbDemoRunning;
      if (statusEl) {
        statusEl.className = 'badge badge-blue';
        statusEl.textContent = L.onbDemoRunning;
        statusEl.classList.remove('hidden');
      }
      try {
        const res = await api('/api/demo/run', { method: 'POST', body: '{}' });
        const msg = L.onbDemoSuccess(
          res.reductionPct != null ? res.reductionPct : 95,
          fmtGroupedInt(res.estimatedSavedTokens || 0),
          res.latencyMs || 0
        );
        if (statusEl) {
          statusEl.className = 'badge badge-green';
          statusEl.textContent = msg;
          statusEl.classList.remove('hidden');
        }
        showToast(msg, 'ok');
        await loadStatsData(false);
      } catch (err) {
        const errCode = err && err.data && err.data.errorCode;
        const errMsg = errCode === 'browser_unavailable' ? L.onbDemoErrBrowser : (err && err.message ? err.message : String(err));
        if (statusEl) {
          statusEl.className = 'badge badge-amber';
          statusEl.textContent = errMsg;
          statusEl.classList.remove('hidden');
        }
        showToast(errMsg, 'warn');
      } finally {
        btn.disabled = false;
        btn.textContent = t().onbDemoBtn;
      }
    };
    document.getElementById('btn-theme').onclick = async () => {
      theme = theme === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = theme;
      try { localStorage.setItem('airbrowse_theme', theme); } catch (_) {}
      updateThemeButton();
      renderDashboard();
      try {
        const updated = await api('/api/config', { method: 'POST', body: JSON.stringify({ patch: { ui: { theme } } }) });
        serverConfig = updated;
        observedRevision = updated.revision;
      } catch (_) {}
    };
    document.getElementById('btn-lang').onclick = async () => {
      lang = lang === 'zh-CN' ? 'en' : 'zh-CN';
      applyStaticLabels();
      renderDashboard();
      renderMcpSnippet();
      renderRulesSnippet();
      renderAgentsList();
      renderAboutAndProducts();
      loadMoreProducts(lang);
      if (activeTab === 'guide' && typeof renderGuideView === 'function') renderGuideView();
      if (activeTab === 'system') loadFeedbackConfig(false);
      updateKeyHint();
      try {
        const updated = await api('/api/config', {
          method: 'POST',
          body: JSON.stringify({
            expectedRevision: observedRevision,
            patch: { ui: { lang } },
          }),
        });
        serverConfig = updated;
        observedRevision = updated.revision;
      } catch (_) {}
    };
    document.getElementById('btn-copy-reopen').onclick = async () => {
      await navigator.clipboard.writeText('airbrowse start').catch(() => {});
      const btn = document.getElementById('btn-copy-reopen');
      btn.textContent = t().copiedInline;
      btn.classList.add('btn-copied');
      setTimeout(() => {
        btn.textContent = 'airbrowse start';
        btn.classList.remove('btn-copied');
      }, 1800);
    };
    document.querySelectorAll('#window-control .seg-btn').forEach((btn) => {
      btn.onclick = () => {
        currentWindow = btn.dataset.window;
        document.querySelectorAll('#window-control .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
        loadStatsData();
      };
    });
    document.querySelectorAll('#trend-mode-control .seg-btn').forEach((btn) => {
      btn.onclick = () => {
        trendMode = btn.dataset.mode;
        document.querySelectorAll('#trend-mode-control .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
        renderTrendChart();
      };
    });
    document.querySelectorAll('#trend-days-control .seg-btn').forEach((btn) => {
      btn.onclick = () => {
        trendDays = Number(btn.dataset.days);
        document.querySelectorAll('#trend-days-control .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
        renderTrendChart();
      };
    });
    document.querySelectorAll('#breakdown-control .seg-btn').forEach((btn) => {
      btn.onclick = () => {
        breakdownDim = btn.dataset.dim;
        document.querySelectorAll('#breakdown-control .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
        renderBreakdownTable();
      };
    });
    document.querySelectorAll('#trace-filter-control .seg-btn').forEach((btn) => {
      btn.onclick = () => {
        traceFilter = btn.dataset.traceFilter;
        document.querySelectorAll('#trace-filter-control .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
        renderRecentTraces();
      };
    });
    const SETTINGS_ANCHOR_IDS = ['sec-provider-card', 'sec-browser-card', 'sec-tuning-card'];
    // Configuration modules are mounted by #ab-cockpit.
    document.querySelectorAll('#mcp-client-control .seg-btn').forEach((btn) => {
      btn.onclick = () => {
        mcpClientPreset = btn.dataset.client;
        document.querySelectorAll('#mcp-client-control .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
        renderMcpSnippet();
      };
    });
    document.getElementById('btn-refresh').onclick = () => loadStatsData();
    document.getElementById('btn-export-png').onclick = () => {
      exportShareCardPng();
      const btn = document.getElementById('btn-export-png');
      btn.textContent = t().exportedInline;
      btn.classList.add('btn-copied');
      setTimeout(() => {
        btn.textContent = t().exportPng;
        btn.classList.remove('btn-copied');
      }, 2000);
    };
    async function dismissActiveMilestone(milestoneId) {
      if (!milestoneId) return;
      if (!dismissedMilestones.includes(milestoneId)) {
        dismissedMilestones = [...dismissedMilestones, milestoneId];
      }
      const banner = document.getElementById('milestone-banner');
      if (banner) banner.classList.add('hidden');
      await api('/api/ui/milestone-dismissed', {
        method: 'POST',
        body: JSON.stringify({ milestoneId }),
      }).catch(() => {});
    }
    const btnMilestoneShare = document.getElementById('btn-milestone-share');
    if (btnMilestoneShare) {
      btnMilestoneShare.onclick = () => {
        const banner = document.getElementById('milestone-banner');
        const milestoneId = banner ? banner.dataset.milestoneId : '';
        exportShareCardPng();
        void dismissActiveMilestone(milestoneId);
      };
    }
    const btnMilestoneDismiss = document.getElementById('btn-milestone-dismiss');
    if (btnMilestoneDismiss) {
      btnMilestoneDismiss.onclick = () => {
        const banner = document.getElementById('milestone-banner');
        const milestoneId = banner ? banner.dataset.milestoneId : '';
        void dismissActiveMilestone(milestoneId);
      };
    }

    function renderDoctorReport(report) {
      const L = t();
      const isZh = lang === 'zh-CN';
      const summaryEl = document.getElementById('doctor-modal-summary');
      const listEl = document.getElementById('doctor-check-list');
      if (!summaryEl || !listEl) return;
      const s = report.summary || { pass: 0, warn: 0, fail: 0 };
      summaryEl.textContent =
        s.warn === 0 && s.fail === 0
          ? L.doctorSummaryHealthy(report.durationMs || 0)
          : L.doctorSummaryIssues(s.pass, s.warn, s.fail, report.durationMs || 0);
      listEl.innerHTML = '';
      (report.checks || []).forEach((chk) => {
        const row = document.createElement('div');
        row.className = 'doctor-item';
        const main = document.createElement('div');
        main.className = 'doctor-item-main';
        const dot = document.createElement('span');
        dot.className = 'doctor-dot ' + (chk.status || 'pass');
        const copy = document.createElement('div');
        const title = document.createElement('div');
        title.className = 'doctor-item-title';
        title.textContent = isZh ? chk.titleZh : chk.titleEn;
        const detail = document.createElement('div');
        detail.className = 'doctor-item-detail';
        detail.textContent = isZh ? chk.detailZh : chk.detailEn;
        copy.appendChild(title);
        copy.appendChild(detail);
        main.appendChild(dot);
        main.appendChild(copy);
        row.appendChild(main);

        if (chk.status !== 'pass' && chk.fixAction) {
          const fixBtn = document.createElement('button');
          fixBtn.type = 'button';
          fixBtn.className = 'btn doctor-item-fix' + (chk.status === 'fail' ? ' btn-primary' : '');
          if (chk.fixAction === 'sync_mcp') fixBtn.textContent = L.doctorFixMcp;
          else if (chk.fixAction === 'update_rules') fixBtn.textContent = L.doctorFixRules;
          else if (chk.fixAction === 'open_extension_guide') fixBtn.textContent = L.doctorFixGuide;
          else fixBtn.textContent = L.doctorFixSettings;

          fixBtn.onclick = async () => {
            if (chk.fixAction === 'open_extension_guide') {
              document.getElementById('doctor-modal')?.classList.add('hidden');
              document.getElementById('tab-mcp')?.click();
              return;
            }
            if (chk.fixAction === 'open_settings') {
              document.getElementById('doctor-modal')?.classList.add('hidden');
              document.getElementById('tab-settings')?.click();
              return;
            }
            fixBtn.disabled = true;
            fixBtn.textContent = L.doctorFixing;
            try {
              const res = await api('/api/doctor/fix', {
                method: 'POST',
                body: JSON.stringify({
                  action: chk.fixAction,
                  targetAgentIds: chk.targetAgentIds || [],
                }),
              });
              showToast(L.doctorFixedToast(res.fixedCount || 0), 'ok');
              await runDoctorCheck();
            } catch (err) {
              showToast(err instanceof Error ? err.message : String(err), 'warn');
              fixBtn.disabled = false;
            }
          };
          row.appendChild(fixBtn);
        }
        listEl.appendChild(row);
      });
    }

    async function runDoctorCheck() {
      const modal = document.getElementById('doctor-modal');
      const summaryEl = document.getElementById('doctor-modal-summary');
      const listEl = document.getElementById('doctor-check-list');
      const rerunBtn = document.getElementById('btn-doctor-rerun');
      if (!modal || !summaryEl || !listEl) return;
      const L = t();
      modal.classList.remove('hidden');
      summaryEl.textContent = L.doctorRunning;
      listEl.innerHTML = '';
      if (rerunBtn) rerunBtn.disabled = true;
      try {
        const report = await api('/api/doctor/run', { method: 'POST', body: '{}' });
        renderDoctorReport(report);
      } catch (err) {
        summaryEl.textContent = err instanceof Error ? err.message : String(err);
      } finally {
        if (rerunBtn) rerunBtn.disabled = false;
      }
    }

    const btnRunDoctor = document.getElementById('btn-run-doctor');
    if (btnRunDoctor) btnRunDoctor.onclick = () => void runDoctorCheck();
    const btnDoctorRerun = document.getElementById('btn-doctor-rerun');
    if (btnDoctorRerun) btnDoctorRerun.onclick = () => void runDoctorCheck();
    const btnCloseDoctor = document.getElementById('btn-close-doctor');
    if (btnCloseDoctor) btnCloseDoctor.onclick = () => document.getElementById('doctor-modal')?.classList.add('hidden');
    const doctorModalEl = document.getElementById('doctor-modal');
    if (doctorModalEl) {
      doctorModalEl.addEventListener('click', (ev) => {
        if (ev.target === doctorModalEl) doctorModalEl.classList.add('hidden');
      });
    }
    document.getElementById('btn-reset-stats').onclick = () => {
      document.getElementById('reset-stats-done').classList.add('hidden');
      document.getElementById('btn-reset-stats').classList.add('hidden');
      document.getElementById('reset-stats-confirm-box').classList.remove('hidden');
    };
    document.getElementById('btn-reset-stats-cancel').onclick = () => {
      document.getElementById('reset-stats-confirm-box').classList.add('hidden');
      document.getElementById('btn-reset-stats').classList.remove('hidden');
    };
    document.getElementById('btn-reset-stats-confirm').onclick = async () => {
      await api('/api/stats/reset', { method: 'POST' });
      document.getElementById('reset-stats-confirm-box').classList.add('hidden');
      document.getElementById('btn-reset-stats').classList.remove('hidden');
      const doneEl = document.getElementById('reset-stats-done');
      doneEl.textContent = t().toastResetOk;
      doneEl.classList.remove('hidden');
      setTimeout(() => doneEl.classList.add('hidden'), 3200);
      await loadStatsData(false);
    };

    async function triggerDesktopInstall(onSuccess, onError) {
      try {
        const res = await api('/api/desktop/install', { method: 'POST' });
        onSuccess(res);
      } catch (err) {
        onError(err);
      }
    }
    document.getElementById('btn-install-desktop').onclick = () => {
      const resEl = document.getElementById('desktop-install-result');
      triggerDesktopInstall(
        (res) => {
          resEl.className = 'badge badge-green';
          resEl.textContent = t().desktopInstalled(res.label);
          resEl.classList.remove('hidden');
        },
        (err) => {
          resEl.className = 'badge badge-amber';
          resEl.textContent = err.message;
          resEl.classList.remove('hidden');
        }
      );
    };
    document.getElementById('btn-mcp-goto-key').onclick = () => {
      switchTab('settings');
      setTimeout(() => {
        const keyInput = document.getElementById('inp-api-key');
        if (keyInput) keyInput.focus();
      }, 60);
    };
    const btnMcpDisable = document.getElementById('btn-mcp-disable-decision');
    if (btnMcpDisable) {
      btnMcpDisable.onclick = async () => {
        btnMcpDisable.disabled = true;
        try {
          await disableDecisionAndRefresh();
        } catch (err) {
          showToast(err.message, 'warn');
        } finally {
          btnMcpDisable.disabled = false;
        }
      };
    }
    document.getElementById('btn-dismiss-console-notice').onclick = async () => {
      const noticeEl = document.getElementById('console-notice');
      if (noticeEl) noticeEl.classList.add('hidden');
      try { localStorage.setItem('airbrowse_console_notice_dismissed', '1'); } catch (_) {}
      try {
        const updated = await api('/api/config', {
          method: 'POST',
          body: JSON.stringify({
            patch: { ui: { dismissedConsoleNotice: true } },
          }),
        });
        serverConfig = updated;
        observedRevision = updated.revision;
      } catch (_) {}
    };
    document.getElementById('btn-dismiss-settings-notice').onclick = async () => {
      const noticeEl = document.getElementById('settings-notice');
      if (noticeEl) noticeEl.classList.add('hidden');
      try { localStorage.setItem('airbrowse_settings_notice_dismissed', '1'); } catch (_) {}
      try {
        const updated = await api('/api/config', {
          method: 'POST',
          body: JSON.stringify({
            patch: { ui: { dismissedSettingsNotice: true } },
          }),
        });
        serverConfig = updated;
        observedRevision = updated.revision;
      } catch (_) {}
    };
    async function saveSystemUiSetting() {
      const badge = document.getElementById('system-save-status');
      try {
        const updated = await api('/api/config', {
          method: 'POST',
          body: JSON.stringify({
            expectedRevision: observedRevision,
            patch: {
              ui: {
                statsEnabled: document.getElementById('inp-stats-enabled').checked,
                recordDomain: document.getElementById('inp-record-domain').checked,
              },
            },
          }),
        });
        serverConfig = updated;
        observedRevision = updated.revision;
        if (badge) {
          badge.className = 'badge badge-green';
          badge.textContent = t().toastSaved;
          badge.classList.remove('hidden');
          setTimeout(() => badge.classList.add('hidden'), 2600);
        }
      } catch (err) {
        if (badge) {
          badge.className = 'badge badge-amber';
          badge.textContent = err.message;
          badge.classList.remove('hidden');
        }
      }
    }
    ['inp-stats-enabled', 'inp-record-domain'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('change', () => saveSystemUiSetting());
    });

    let pendingImportContent = '';
    let pendingImportMode = 'append';
    document.getElementById('btn-export-stats').onclick = async () => {
      const res = await fetch('/api/stats/export', { headers: { 'X-AirBrowse-Token': TOKEN } });
      if (!res.ok) return;
      const blob = await res.blob();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'airbrowse-events-' + new Date().toISOString().slice(0, 10) + '.jsonl';
      a.click();
      URL.revokeObjectURL(a.href);
      const btn = document.getElementById('btn-export-stats');
      btn.textContent = t().exportedStatsInline;
      btn.classList.add('btn-copied');
      setTimeout(() => {
        btn.textContent = t().btnExportStats;
        btn.classList.remove('btn-copied');
      }, 2000);
    };
    document.getElementById('btn-import-stats').onclick = () => {
      document.getElementById('sync-stats-result').classList.add('hidden');
      const inp = document.getElementById('inp-import-stats-file');
      inp.value = '';
      inp.click();
    };
    document.getElementById('inp-import-stats-file').onchange = async (ev) => {
      const file = ev.target.files && ev.target.files[0];
      if (!file) return;
      pendingImportContent = await file.text();
      pendingImportMode = 'append';
      document.getElementById('import-file-name').textContent = file.name;
      document.querySelectorAll('#import-mode-control .seg-btn').forEach((b) => {
        b.classList.toggle('active', b.dataset.importMode === 'append');
      });
      document.getElementById('import-replace-warn').classList.add('hidden');
      document.getElementById('btn-import-confirm').className = 'btn btn-primary';
      document.getElementById('import-stats-panel').classList.remove('hidden');
    };
    document.querySelectorAll('#import-mode-control .seg-btn').forEach((btn) => {
      btn.onclick = () => {
        pendingImportMode = btn.dataset.importMode;
        document.querySelectorAll('#import-mode-control .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
        const isReplace = pendingImportMode === 'replace';
        document.getElementById('import-replace-warn').classList.toggle('hidden', !isReplace);
        document.getElementById('btn-import-confirm').className = isReplace ? 'btn btn-danger-solid' : 'btn btn-primary';
      };
    });
    document.getElementById('btn-import-cancel').onclick = () => {
      pendingImportContent = '';
      document.getElementById('import-stats-panel').classList.add('hidden');
    };
    document.getElementById('btn-import-confirm').onclick = async () => {
      const resBadge = document.getElementById('sync-stats-result');
      try {
        const result = await api('/api/stats/import', {
          method: 'POST',
          body: JSON.stringify({ mode: pendingImportMode, content: pendingImportContent }),
        });
        document.getElementById('import-stats-panel').classList.add('hidden');
        pendingImportContent = '';
        resBadge.className = 'badge badge-green';
        resBadge.textContent = result.mode === 'replace'
          ? t().importResultReplace(result.importedCount, result.skippedDuplicateCount)
          : t().importResultAppend(result.importedCount, result.skippedDuplicateCount, result.totalCount);
        resBadge.classList.remove('hidden');
        await loadStatsData(false);
      } catch (err) {
        resBadge.className = 'badge badge-amber';
        resBadge.textContent = err.message;
        resBadge.classList.remove('hidden');
      }
    };

    function syncKeyActionButtons() {
      const inp = document.getElementById('inp-api-key');
      const hasVal = Boolean(inp && inp.value.trim().length > 0);
      document.getElementById('btn-confirm-key').classList.toggle('hidden', !hasVal);
      document.getElementById('btn-cancel-key').classList.toggle('hidden', !hasVal);
    }
    const inpDecToggle = document.getElementById('inp-decision-enabled');
    if (inpDecToggle) {
      inpDecToggle.addEventListener('change', () => {
        syncDecisionUiState();
        setDirty(true);
      });
    }
    document.getElementById('prov-google').onclick = () => selectProviderCard('google', true);
    document.getElementById('prov-system-one').onclick = () => selectProviderCard('system-one', true);
    document.getElementById('bmode-managed').onclick = () => selectBrowserModeCard('managed', true);
    document.getElementById('bmode-extension').onclick = () => selectBrowserModeCard('extension', true);
    const saveQuickBrowserMode = async (mode) => {
      selectBrowserModeCard(mode, false);
      try {
        const updated = await api('/api/config', {
          method: 'POST',
          body: JSON.stringify({ patch: { browser: { mode } } }),
        });
        populateSettingsForm(updated);
        if (mode === 'extension') {
          switchTab('settings'); const el = document.getElementById('sec-browser-card');
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        showToast(t().toastSaved, 'ok');
      } catch (err) {
        showToast(err.message, 'warn');
      }
    };
    document.getElementById('onb-bmode-managed').onclick = () => saveQuickBrowserMode('managed');
    document.getElementById('onb-bmode-extension').onclick = () => saveQuickBrowserMode('extension');
    document.getElementById('btn-refresh-ext-status').onclick = () => loadExtensionStatus();
    document.getElementById('btn-open-ext-folder').onclick = async () => {
      try {
        await api('/api/extension/open-folder', { method: 'POST', body: '{}' });
        showToast(t().extFolderOpened, 'ok');
      } catch (err) {
        showToast(err.message, 'warn');
      }
    };
    document.getElementById('inp-api-key').addEventListener('input', () => syncKeyActionButtons());
    document.getElementById('inp-api-key').addEventListener('keydown', (ev) => {
      const hasVal = document.getElementById('inp-api-key').value.trim().length > 0;
      if (!hasVal) return;
      if (ev.key === 'Enter') {
        ev.preventDefault();
        document.getElementById('btn-confirm-key').click();
      } else if (ev.key === 'Escape') {
        ev.preventDefault();
        document.getElementById('btn-cancel-key').click();
      }
    });
    document.getElementById('btn-cancel-key').onclick = () => {
      document.getElementById('inp-api-key').value = '';
      syncKeyActionButtons();
    };
    document.getElementById('btn-confirm-key').onclick = async () => {
      const inp = document.getElementById('inp-api-key');
      const rawKey = inp.value.trim();
      if (!rawKey) return;
      const confirmBtn = document.getElementById('btn-confirm-key');
      const cancelBtn = document.getElementById('btn-cancel-key');
      const prov = getSelectedProvider();
      const keys = prov === 'google' ? { geminiApiKey: rawKey } : { jevApiKey: rawKey };
      confirmBtn.disabled = true;
      cancelBtn.disabled = true;
      confirmBtn.textContent = t().savingKey;
      try {
        const updated = await api('/api/config', {
          method: 'POST',
          body: JSON.stringify({
            expectedRevision: observedRevision,
            patch: { provider: prov, keys },
          }),
        });
        serverConfig = updated;
        observedRevision = updated.revision;
        document.getElementById('cfg-meta-path').textContent = '~/.airbrowse/config.json · Revision #' + updated.revision;
        inp.value = '';
        syncKeyActionButtons();
        updateKeyHint();
        await loadStatsData(false);
        window.abPanel?.sync(); showToast(t().keySavedInline, 'ok');
      } catch (err) {
        if (err.status === 409) {
          setInlineSaveStatus(t().toastExternalChange, 'warn', t().toastSyncBtn, () => loadConfigData(true));
        } else {
          setInlineSaveStatus(err.message, 'warn');
        }
      } finally {
        confirmBtn.disabled = false;
        cancelBtn.disabled = false;
        confirmBtn.textContent = t().confirmKey;
      }
    };
    document.querySelectorAll('#view-settings input, #view-settings select').forEach((el) => {
      if (el.id === 'inp-api-key') return;
      el.addEventListener('change', () => setDirty(true));
      el.addEventListener('input', () => setDirty(true));
    });
    TUNE_KEYS.forEach((k) => {
      const numEl = document.getElementById('inp-' + k);
      const rngEl = document.getElementById('rng-' + k);
      if (!numEl || !rngEl) return;
      rngEl.addEventListener('input', () => {
        numEl.value = rngEl.value;
        syncSliderTrack(rngEl);
        setDirty(true);
      });
      numEl.addEventListener('input', () => {
        const v = Number(numEl.value);
        if (!Number.isNaN(v)) {
          const min = Number(rngEl.min);
          const max = Number(rngEl.max);
          rngEl.value = String(Math.min(max, Math.max(min, v)));
          syncSliderTrack(rngEl);
        }
        setDirty(true);
      });
    });
    document.getElementById('btn-discard').onclick = () => { if (serverConfig) populateSettingsForm(serverConfig); };
    document.getElementById('btn-reset-tuning').onclick = () => {
      const defs = AB_DEFAULTS;
      Object.entries(defs).forEach(([k, v]) => {
        document.getElementById('inp-' + k).value = v;
        const rng = document.getElementById('rng-' + k);
        if (rng) { rng.value = v; syncSliderTrack(rng); }
      });
      setDirty(true);
    };
    document.getElementById('btn-copy-mcp').onclick = async () => {
      const text = document.getElementById('mcp-snippet-code').textContent || '';
      await navigator.clipboard.writeText(text);
      const btn = document.getElementById('btn-copy-mcp');
      btn.textContent = t().copiedInline;
      btn.classList.add('btn-copied');
      setTimeout(() => {
        btn.textContent = t().copyMcp;
        btn.classList.remove('btn-copied');
      }, 2000);
    };
    document.querySelectorAll('#mcp-first-prompt-mode .seg-btn').forEach((btn) => {
      btn.onclick = () => {
        firstPromptMode = btn.dataset.mode || 'coding';
        firstPromptModeManual = true;
        if (typeof renderFirstTestPrompt === 'function') renderFirstTestPrompt();
      };
    });
    const btnCopyFirstPrompt = document.getElementById('btn-copy-first-prompt');
    if (btnCopyFirstPrompt) {
      btnCopyFirstPrompt.onclick = async () => {
        const text = (document.getElementById('mcp-first-prompt-code') || {}).textContent || '';
        await navigator.clipboard.writeText(text);
        btnCopyFirstPrompt.textContent = t().copiedInline;
        btnCopyFirstPrompt.classList.add('btn-copied');
        setTimeout(() => {
          btnCopyFirstPrompt.textContent = t().copyFirstPrompt;
          btnCopyFirstPrompt.classList.remove('btn-copied');
        }, 2000);
      };
    }
    document.getElementById('btn-copy-rules').onclick = async () => {
      const text = document.getElementById('mcp-rules-code').textContent || '';
      await navigator.clipboard.writeText(text);
      const btn = document.getElementById('btn-copy-rules');
      btn.textContent = t().copiedInline;
      btn.classList.add('btn-copied');
      setTimeout(() => {
        btn.textContent = t().copyRules;
        btn.classList.remove('btn-copied');
      }, 2000);
    };
    document.getElementById('btn-test-conn').onclick = async () => {
      const btn = document.getElementById('btn-test-conn');
      const badge = document.getElementById('test-conn-result');
      const hintBox = document.getElementById('test-conn-hint');
      btn.disabled = true;
      btn.textContent = t().testingConn;
      badge.classList.add('hidden');
      if (hintBox) {
        hintBox.classList.add('hidden');
        hintBox.innerHTML = '';
      }
      try {
        const prov = getSelectedProvider();
        const res = await api('/api/test-connection', {
          method: 'POST',
          body: JSON.stringify({
            provider: prov,
            model: document.getElementById('inp-model').value.trim(),
            baseUrl: document.getElementById('inp-base-url').value.trim(),
            apiKey: document.getElementById('inp-api-key').value.trim() || undefined,
          }),
        });
        badge.className = 'badge badge-green';
        badge.textContent = t().testOk(res.latencyMs, res.inputTokens);
      } catch (err) {
        const L = t();
        const errCode = (err && err.data && err.data.errorCode) ? err.data.errorCode : 'unknown';
        const errInfo = (L.testErrMap && L.testErrMap[errCode]) || L.testErrMap.unknown;
        badge.className = 'badge badge-amber';
        badge.textContent = errInfo.title;
        if (hintBox) {
          const actionHtml = errInfo.action && errInfo.target
            ? '<button type="button" class="toast-action" data-focus-target="' + esc(errInfo.target) + '">' + esc(errInfo.action) + '</button>'
            : '';
          hintBox.innerHTML =
            '<div class="test-conn-detail-head">' +
              '<span class="test-conn-detail-title">' + esc(errInfo.title) + '</span>' +
              actionHtml +
            '</div>' +
            '<div class="test-conn-detail-hint">' + esc(errInfo.hint) + '</div>' +
            '<div class="test-conn-detail-raw">' + esc(L.testErrRawPrefix + (err && err.message ? err.message : String(err))) + '</div>';
          hintBox.classList.remove('hidden');
          const jumpBtn = hintBox.querySelector('[data-focus-target]');
          if (jumpBtn) {
            jumpBtn.onclick = () => {
              const targetEl = document.getElementById(jumpBtn.dataset.focusTarget);
              if (targetEl) {
                targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
                setTimeout(() => targetEl.focus(), 180);
              }
            };
          }
        }
      } finally {
        btn.disabled = false;
        btn.textContent = t().testConn;
      }
    };
    document.getElementById('btn-clear-proxy').onclick = async () => {
      try {
        const updated = await api('/api/config', { method: 'POST', body: JSON.stringify({ patch: { network: { proxy: '' } } }) });
        populateSettingsForm(updated);
        await loadStatsData(false);
        showToast(t().toastSaved, 'ok');
      } catch (err) {
        showToast(err.message, 'warn');
      }
    };
    document.getElementById('btn-save-config').onclick = async () => {
      const prov = getSelectedProvider();
      const rawKey = document.getElementById('inp-api-key').value.trim();
      const keys = {};
      if (rawKey) {
        if (prov === 'google') keys.geminiApiKey = rawKey;
        else keys.jevApiKey = rawKey;
      }
      const proxyVal = document.getElementById('inp-proxy').value.trim();
      const payload = {
        expectedRevision: observedRevision,
        patch: {
          decisionEnabled: document.getElementById('inp-decision-enabled').checked,
          provider: prov,
          model: document.getElementById('inp-model').value.trim(),
          baseUrl: document.getElementById('inp-base-url').value.trim(),
          keys,
          browser: {
            mode: getSelectedBrowserMode(),
            extensionBridgePort: Number(document.getElementById('inp-bridge-port').value) || 19384,
            channel: document.getElementById('inp-channel').value,
            headless: !document.getElementById('inp-headed').checked,
            keepOpenOnExit: document.getElementById('inp-keep-open').checked,
            profileDir: document.getElementById('inp-profile-dir').value.trim(),
            cdpUrl: document.getElementById('inp-cdp-url').value.trim(),
          },
          ...(proxyVal ? { network: { proxy: proxyVal } } : {}),
          ui: {
            statsEnabled: document.getElementById('inp-stats-enabled').checked,
            recordDomain: document.getElementById('inp-record-domain').checked,
          },
          tuning: {
            maxDistillTokens: Number(document.getElementById('inp-maxDistillTokens').value),
            maxCandidates: Number(document.getElementById('inp-maxCandidates').value),
            minConfidence: Number(document.getElementById('inp-minConfidence').value),
            minMargin: Number(document.getElementById('inp-minMargin').value),
            defaultMaxSteps: Number(document.getElementById('inp-defaultMaxSteps').value),
            decisionTimeoutMs: Number(document.getElementById('inp-decisionTimeoutMs').value),
            actionTimeoutMs: Number(document.getElementById('inp-actionTimeoutMs').value),
          },
        },
      };
      try {
        const updated = await api('/api/config', { method: 'POST', body: JSON.stringify(payload) });
        populateSettingsForm(updated);
        await loadStatsData(false);
        showToast(t().toastSaved, 'ok');
      } catch (err) {
        if (err.status === 409) {
          setInlineSaveStatus(t().toastExternalChange, 'warn', t().toastSyncBtn, () => loadConfigData(true));
        } else {
          setInlineSaveStatus(err.message, 'warn');
        }
      }
    };

`;
