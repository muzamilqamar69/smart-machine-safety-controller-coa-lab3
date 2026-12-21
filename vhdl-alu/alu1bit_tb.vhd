-- ============================================================
-- Computer Organization & Architecture Lab - Lab # 3
-- Creating your own library + 1-bit ALU implementation
-- Muhammad Muzamil Qamar | FA23-BCS-287 | Section C
-- ============================================================

library IEEE;
use IEEE.STD_LOGIC_1164.ALL;

-- Testbench for the 1-bit ALU.
-- Selector: 00 = AND, 01 = OR, 10 = NAND, 11 = ADD (full adder sum)
-- y is always the full adder carry-out.
entity alu1bit_tb is
end alu1bit_tb;

architecture sim of alu1bit_tb is
    component alu1bit
        Port ( In1, In2, C_in, S1, S0 : in  STD_LOGIC;
               x, y                   : out STD_LOGIC);
    end component;
    signal In1, In2, C_in, S1, S0, x, y : STD_LOGIC := '0';
begin
    UUT : alu1bit port map (In1 => In1, In2 => In2, C_in => C_in,
                            S1 => S1, S0 => S0, x => x, y => y);
    process
    begin
        -- In1=1, In2=1, C_in=1 : AND=1, OR=1, NAND=0, ADD sum=1, C_out=1
        In1<='1'; In2<='1'; C_in<='1';
        S1<='0'; S0<='0'; wait for 10 ns;   -- AND  -> x=1
        S1<='0'; S0<='1'; wait for 10 ns;   -- OR   -> x=1
        S1<='1'; S0<='0'; wait for 10 ns;   -- NAND -> x=0
        S1<='1'; S0<='1'; wait for 10 ns;   -- ADD  -> x=1, y=1
        -- In1=1, In2=0, C_in=0 : AND=0, OR=1, NAND=1, ADD sum=1, C_out=0
        In1<='1'; In2<='0'; C_in<='0';
        S1<='0'; S0<='0'; wait for 10 ns;   -- AND  -> x=0
        S1<='0'; S0<='1'; wait for 10 ns;   -- OR   -> x=1
        S1<='1'; S0<='0'; wait for 10 ns;   -- NAND -> x=1
        S1<='1'; S0<='1'; wait for 10 ns;   -- ADD  -> x=1, y=0
        wait;
    end process;
end sim;
