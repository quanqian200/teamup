package com.teamup.service;
import com.teamup.model.Competition;
import java.util.List;
import java.util.Locale;
public class CompetitionService {
    private static final List<Competition> DEMO = List.of(
            new Competition(1, "数学建模竞赛（示例）", "数学建模", "待公布", "组队分析问题并提交作品。"),
            new Competition(2, "程序设计竞赛（示例）", "程序设计", "待公布", "团队协作解决编程问题。"),
            new Competition(3, "创新创业竞赛（示例）", "创新创业", "待公布", "寻找志同道合的伙伴。")
    );
    public List<Competition> search(String keyword) {
        String q = keyword == null ? "" : keyword.trim().toLowerCase(Locale.ROOT);
        return DEMO.stream().filter(c -> c.getName().toLowerCase(Locale.ROOT).contains(q) || c.getCategory().toLowerCase(Locale.ROOT).contains(q)).toList();
    }
    }

