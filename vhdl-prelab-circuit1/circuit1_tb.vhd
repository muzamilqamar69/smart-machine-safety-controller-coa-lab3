-- ============================================================
-- Computer Organization & Architecture Lab - Lab # 3
-- Creating your own library + 1-bit ALU implementation
-- Muhammad Muzamil Qamar | FA23-BCS-287 | Section C
-- ============================================================

library IEEE;
use IEEE.STD_LOGIC_1164.ALL;

entity circuit1_tb is
end circuit1_tb;

architecture sim of circuit1_tb is
    component circuit1
        Port ( a, b, c, d : in  STD_LOGIC;
               x, y       : out STD_LOGIC);
    end component;
    signal a, b, c, d, x, y : STD_LOGIC := '0';
begin
    UUT : circuit1 port map (a => a, b => b, c => c, d => d, x => x, y => y);
    process
    begin
        a<='0'; b<='0'; c<='0'; d<='0'; wait for 10 ns;  -- x=1, y=1
        a<='1'; b<='1'; c<='1'; d<='1'; wait for 10 ns;  -- x=0, y=1
        a<='0'; b<='0'; c<='1'; d<='1'; wait for 10 ns;  -- x=1, y=0
        a<='1'; b<='0'; c<='1'; d<='0'; wait for 10 ns;  -- x=1, y=1
        wait;
    end process;
end sim;
