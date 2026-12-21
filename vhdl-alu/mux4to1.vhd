-- ============================================================
-- Computer Organization & Architecture Lab - Lab # 3
-- Creating your own library + 1-bit ALU implementation
-- Muhammad Muzamil Qamar | FA23-BCS-287 | Section C
-- ============================================================

library IEEE;
use IEEE.STD_LOGIC_1164.ALL;

entity mux4to1 is
    Port ( d0  : in  STD_LOGIC;
           d1  : in  STD_LOGIC;
           d2  : in  STD_LOGIC;
           d3  : in  STD_LOGIC;
           sel : in  STD_LOGIC_VECTOR (1 downto 0);
           y   : out STD_LOGIC);
end mux4to1;

architecture Dataflow of mux4to1 is
begin
    with sel select
        y <= d0 when "00",
             d1 when "01",
             d2 when "10",
             d3 when others;   -- "11"
end Dataflow;
